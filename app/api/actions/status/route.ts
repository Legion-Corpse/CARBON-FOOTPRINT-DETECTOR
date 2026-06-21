import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { weekOf } from "@/lib/week";

const STATUSES = new Set(["considering", "adopted", "rejected"]);

// Upserts the user's relationship to an action card (considering/adopted/rejected).
export async function POST(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const actionCardId = body?.actionCardId;
  const status = body?.status;

  if (typeof actionCardId !== "string" || !STATUSES.has(status)) {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  const weekAdopted = status === "adopted" ? weekOf() : null;

  await prisma.userAction.upsert({
    where: { userId_actionCardId: { userId, actionCardId } },
    create: { userId, actionCardId, status, weekAdopted },
    update: { status, weekAdopted },
  });

  return NextResponse.json({ ok: true, status });
}
