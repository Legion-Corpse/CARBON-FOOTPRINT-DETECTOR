import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateInviteCode, isValidCodeFormat } from "@/lib/pods";

const MAX_RETRIES = 5;

// Create a new pod with a unique invite code.
// Returns { code, podId, name }.
export async function POST(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const name =
    typeof body?.name === "string" && body.name.trim()
      ? body.name.trim().slice(0, 60)
      : "My Pod";

  // Retry until we get a unique invite code (collision is extremely rare).
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const code = generateInviteCode();
    if (!isValidCodeFormat(code)) continue; // should never happen

    const existing = await prisma.pod.findUnique({ where: { inviteCode: code } });
    if (existing) continue;

    const pod = await prisma.pod.create({
      data: {
        name,
        inviteCode: code,
        memberships: { create: { userId } },
      },
    });

    return NextResponse.json({ ok: true, code: pod.inviteCode, podId: pod.id, name: pod.name });
  }

  return NextResponse.json({ error: "could not generate unique code" }, { status: 500 });
}
