import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { normaliseCode, isValidCodeFormat } from "@/lib/pods";

// Join an existing pod by its invite code.
// Returns { ok, podId, name, code } or 404.
export async function POST(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const raw = typeof body?.code === "string" ? body.code : "";
  const code = normaliseCode(raw);

  if (!isValidCodeFormat(code)) {
    return NextResponse.json(
      { error: "invalid code format — must be 6 characters [A-Z2-9]" },
      { status: 400 },
    );
  }

  const pod = await prisma.pod.findUnique({ where: { inviteCode: code } });
  if (!pod) {
    return NextResponse.json({ error: "pod not found" }, { status: 404 });
  }

  // Upsert — idempotent so double-joining is a no-op.
  await prisma.podMembership.upsert({
    where: { podId_userId: { podId: pod.id, userId } },
    create: { podId: pod.id, userId },
    update: {},
  });

  return NextResponse.json({ ok: true, code: pod.inviteCode, podId: pod.id, name: pod.name });
}
