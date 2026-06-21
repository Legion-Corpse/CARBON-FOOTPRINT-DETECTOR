"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmissionValue } from "@/components/emission/EmissionValue";

export interface ActionItem {
  id: string;
  title: string;
  category: string;
  impactConfidenceLow: number;
  impactConfidenceHigh: number;
  effortLevel: "low" | "medium" | "high";
  source: string;
  verified: boolean;
  status: "considering" | "adopted" | "rejected" | null;
}

type Status = ActionItem["status"];

const EFFORT_VARIANT: Record<
  ActionItem["effortLevel"],
  "secondary" | "outline" | "warning"
> = {
  low: "secondary",
  medium: "outline",
  high: "warning",
};

export function ActionList({ items, scaleMax }: { items: ActionItem[]; scaleMax: number }) {
  const [statuses, setStatuses] = React.useState<Record<string, Status>>(
    Object.fromEntries(items.map((i) => [i.id, i.status])),
  );
  const [pending, setPending] = React.useState<string | null>(null);

  async function setStatus(actionCardId: string, status: Status) {
    if (!status) return;
    setPending(actionCardId);
    const prev = statuses[actionCardId];
    setStatuses((s) => ({ ...s, [actionCardId]: status }));
    const res = await fetch("/api/actions/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionCardId, status }),
    });
    if (!res.ok) {
      setStatuses((s) => ({ ...s, [actionCardId]: prev })); // roll back
    }
    setPending(null);
  }

  return (
    <ol className="space-y-3">
      {items.map((item, i) => {
        const status = statuses[item.id];
        return (
          <li key={item.id}>
            <Card>
              <CardContent className="space-y-3 py-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.title}</span>
                      <Badge variant={EFFORT_VARIANT[item.effortLevel]}>
                        {item.effortLevel} effort
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.category}</p>
                  </div>
                </div>

                <EmissionValue
                  label="Estimated annual saving"
                  low={item.impactConfidenceLow}
                  high={item.impactConfidenceHigh}
                  unit="kgCO2e/year"
                  source={item.source}
                  verified={item.verified}
                  scaleMax={scaleMax}
                />

                <div className="flex flex-wrap gap-2 pt-1">
                  {(["adopted", "considering", "rejected"] as const).map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={status === s ? "default" : "outline"}
                      disabled={pending === item.id}
                      onClick={() => setStatus(item.id, s)}
                    >
                      {s === "adopted"
                        ? "Adopted"
                        : s === "considering"
                          ? "Considering"
                          : "Not for me"}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ol>
  );
}
