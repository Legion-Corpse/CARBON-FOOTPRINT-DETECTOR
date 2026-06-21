import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CategoryStat {
  category: string;
  label: string;
  adoptedCount: number; // members with ≥1 adopted action in this category
  totalMembers: number;
}

interface PodAggregateStatsProps {
  stats: CategoryStat[];
  memberCount: number;
}

const CATEGORY_EMOJI: Record<string, string> = {
  electricity: "⚡",
  transport: "🚌",
  diet: "🥗",
};

export function PodAggregateStats({ stats, memberCount }: PodAggregateStatsProps) {
  return (
    <div className="space-y-4">
      {/* Privacy disclaimer — always shown, always first. */}
      <Card className="border-muted bg-muted/40">
        <CardContent className="py-4 text-xs text-muted-foreground">
          <strong>Privacy:</strong> Counts are aggregated across all members.
          Individual data, names, and per-person footprints are never shown to
          other pod members — only group totals.
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        {memberCount} {memberCount === 1 ? "member" : "members"} in this pod.
      </p>

      {stats.map((s) => {
        const pct = s.totalMembers > 0 ? Math.round((s.adoptedCount / s.totalMembers) * 100) : 0;
        return (
          <Card key={s.category}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">
                  {CATEGORY_EMOJI[s.category] ?? "🌱"} {s.label}
                </span>
                <Badge variant={s.adoptedCount > 0 ? "default" : "secondary"}>
                  {s.adoptedCount} / {s.totalMembers} adopted
                </Badge>
              </div>
              {/* Simple bar */}
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${pct}%` }}
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${pct}% of members adopted a ${s.label.toLowerCase()} action`}
                />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {s.adoptedCount === 0
                  ? `No one has adopted a ${s.label.toLowerCase()} action yet.`
                  : s.adoptedCount === s.totalMembers
                    ? `Everyone has adopted at least one ${s.label.toLowerCase()} action.`
                    : `${s.adoptedCount} of ${s.totalMembers} ${s.totalMembers === 1 ? "member has" : "members have"} adopted at least one ${s.label.toLowerCase()} action.`}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
