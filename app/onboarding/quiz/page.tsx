import Link from "next/link";
import { prisma } from "@/lib/db";
import { RankQuiz, type QuizItem } from "@/components/quiz/RankQuiz";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function loadItems(): Promise<QuizItem[] | null> {
  try {
    const rows = await prisma.misperceptionQuizItem.findMany();
    return rows.map((r) => ({
      id: r.id,
      actionDescription: r.actionDescription,
      actualImpactRank: r.actualImpactRank,
      source: r.source,
    }));
  } catch {
    return null;
  }
}

export default async function QuizPage() {
  const items = await loadItems();

  return (
    <div className="space-y-6 py-6">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Step 1 of 2 · before any numbers
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Which actions cut the most carbon?
        </h1>
        <p className="text-muted-foreground">
          Rank these common actions by impact. Then we&apos;ll show you the
          actual order — the gap is usually the interesting part.
        </p>
      </div>

      {items === null ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            The quiz dataset isn&apos;t loaded. Run{" "}
            <code className="rounded bg-muted px-1">npm run db:seed</code> after
            configuring the database. (Seeded data is unverified placeholder data
            — see the seed warning.)
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            No quiz items found. Seed the database first.
          </CardContent>
        </Card>
      ) : (
        <RankQuiz items={shuffle(items)} />
      )}

      <div className="border-t pt-4">
        <Button asChild variant="outline">
          <Link href="/onboarding/survey">Continue to the baseline survey →</Link>
        </Button>
      </div>
    </div>
  );
}
