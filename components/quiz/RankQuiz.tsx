"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SourceLink } from "@/components/emission/SourceLink";

export interface QuizItem {
  id: string;
  actionDescription: string;
  actualImpactRank: number;
  source: string;
}

/**
 * Misperception quiz: the user ranks actions high→low by impact, then we reveal
 * the actual sourced ranking. This runs FIRST in onboarding, before any
 * footprint number — the point is to correct intuition, not to total a score.
 */
export function RankQuiz({
  items,
  onComplete,
}: {
  items: QuizItem[];
  onComplete?: (guessed: string[], actual: string[]) => void;
}) {
  // Start in the order given (shuffled by the server); user reorders.
  const [order, setOrder] = React.useState<QuizItem[]>(items);
  const [revealed, setRevealed] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const actual = React.useMemo(
    () => [...items].sort((a, b) => a.actualImpactRank - b.actualImpactRank),
    [items],
  );

  function move(index: number, dir: -1 | 1) {
    const next = index + dir;
    if (next < 0 || next >= order.length) return;
    const copy = [...order];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    setOrder(copy);
  }

  async function submit() {
    setSubmitting(true);
    const guessedIds = order.map((i) => i.id);
    const actualIds = actual.map((i) => i.id);
    try {
      await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guessedRanking: guessedIds, actualRanking: actualIds }),
      });
    } catch {
      // Storing the result is best-effort; the reveal still proceeds.
    }
    setRevealed(true);
    setSubmitting(false);
    onComplete?.(guessedIds, actualIds);
  }

  if (revealed) {
    const guessedRankById = new Map(order.map((it, i) => [it.id, i + 1]));
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Your ranking vs. the actual ranking. Big gaps are exactly the
          misperceptions worth noticing.
        </p>
        <ol className="space-y-2">
          {actual.map((item, i) => {
            const guessed = guessedRankById.get(item.id)!;
            const delta = guessed - (i + 1);
            return (
              <li key={item.id}>
                <Card>
                  <CardContent className="flex items-center gap-3 py-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                      {i + 1}
                    </span>
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        {item.actionDescription}
                      </div>
                      <SourceLink source={item.source} />
                    </div>
                    <Badge variant={delta === 0 ? "secondary" : "outline"}>
                      {delta === 0
                        ? "you nailed it"
                        : `you had #${guessed}`}
                    </Badge>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Drag-free ranking: order these from{" "}
        <strong>highest impact (top)</strong> to lowest. You&apos;ll see the
        actual ranking after you submit.
      </p>
      <ol className="space-y-2">
        {order.map((item, i) => (
          <li key={item.id}>
            <Card>
              <CardContent className="flex items-center gap-3 py-3">
                <span className="w-5 text-sm text-muted-foreground tabular-nums">
                  {i + 1}
                </span>
                <span className="flex-1 text-sm font-medium">
                  {item.actionDescription}
                </span>
                <div className="flex flex-col gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 px-2"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label="Move up"
                  >
                    ↑
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 px-2"
                    onClick={() => move(i, 1)}
                    disabled={i === order.length - 1}
                    aria-label="Move down"
                  >
                    ↓
                  </Button>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
      <Button onClick={submit} disabled={submitting}>
        {submitting ? "Revealing…" : "Reveal the actual ranking"}
      </Button>
    </div>
  );
}
