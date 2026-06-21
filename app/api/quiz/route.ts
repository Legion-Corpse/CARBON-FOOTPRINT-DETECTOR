import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// Stores a misperception-quiz result. The quiz can be taken before sign-in, so a
// missing session is not an error — we just skip persistence.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const guessed = body?.guessedRanking;
  const actual = body?.actualRanking;

  if (!Array.isArray(guessed) || !Array.isArray(actual)) {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ stored: false });
  }

  await prisma.misperceptionQuizResult.create({
    data: {
      userId,
      guessedRanking: guessed.map(String),
      actualRanking: actual.map(String),
    },
  });

  return NextResponse.json({ stored: true });
}
