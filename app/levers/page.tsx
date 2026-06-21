import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Public page — no auth required. Lists all systemic levers + their linked action cards.
export const dynamic = "force-dynamic";

const CATEGORY_EMOJI: Record<string, string> = {
  electricity: "⚡",
  transport: "🚌",
  diet: "🥗",
};

export default async function LeversPage() {
  const levers = await prisma.systemicLever.findMany({
    include: {
      actionCards: {
        select: { id: true, title: true, category: true, effortLevel: true },
      },
    },
    orderBy: { category: "asc" },
  });

  return (
    <div className="space-y-8 py-6">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Beyond individual actions
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Systemic levers
        </h1>
        <p className="text-muted-foreground">
          Individual behaviour changes are capped by the systems around us. These
          levers are advocacy and policy actions that shift the baseline for
          everyone — not just yourself.
        </p>
      </div>

      {levers.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            No levers seeded yet. Run{" "}
            <code className="rounded bg-muted px-1">npm run db:seed</code>.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {levers.map((lever) => (
            <Card key={lever.id}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  {CATEGORY_EMOJI[lever.category] ?? "🌍"} {lever.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{lever.description}</p>

                <a
                  href={lever.actionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Take action ↗
                </a>

                {lever.actionCards.length > 0 && (
                  <div className="space-y-2 border-t pt-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Related individual actions
                    </p>
                    <ul className="space-y-1.5">
                      {lever.actionCards.map((card) => (
                        <li
                          key={card.id}
                          className="flex items-center justify-between gap-2 text-sm"
                        >
                          <span>{card.title}</span>
                          <Badge variant="secondary" className="shrink-0">
                            {card.effortLevel} effort
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="border-t pt-4">
        <Link
          href="/recommendations"
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          ← Back to recommendations
        </Link>
      </div>
    </div>
  );
}
