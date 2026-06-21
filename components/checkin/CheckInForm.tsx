"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const TRANSPORT = [
  { value: "", label: "No change" },
  { value: "car_petrol", label: "Mostly a petrol/diesel car" },
  { value: "two_wheeler", label: "Mostly a two-wheeler" },
  { value: "public_transit", label: "Mostly public transit" },
  { value: "walk_cycle", label: "Mostly walking / cycling" },
];

const DIET = [
  { value: "", label: "No change" },
  { value: "heavy_meat", label: "Meat with most meals" },
  { value: "average", label: "Mixed / average" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
];

const selectClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function CheckInForm({
  consideringActions,
}: {
  consideringActions: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(e.currentTarget);

    const changes: Record<string, string | number> = {};
    const t = form.get("primaryTransportMode");
    const d = form.get("dietPattern");
    const h = form.get("householdSize");
    if (typeof t === "string" && t) changes.primaryTransportMode = t;
    if (typeof d === "string" && d) changes.dietPattern = d;
    if (typeof h === "string" && h) changes.householdSize = Number(h);

    const adoptedActionIds = form.getAll("adopted").map(String);

    const res = await fetch("/api/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ changes, adoptedActionIds }),
    });

    if (!res.ok) {
      setSubmitting(false);
      setError("Could not save your check-in. Please try again.");
      return;
    }
    router.push("/results");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <fieldset className="space-y-4">
        <legend className="text-sm font-medium">Did anything change?</legend>

        <label className="block space-y-1.5">
          <span className="text-sm text-muted-foreground">How you get around</span>
          <select name="primaryTransportMode" className={selectClass} defaultValue="">
            {TRANSPORT.map((o) => (
              <option key={o.label} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm text-muted-foreground">Your diet</span>
          <select name="dietPattern" className={selectClass} defaultValue="">
            {DIET.map((o) => (
              <option key={o.label} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm text-muted-foreground">
            Household size (leave blank for no change)
          </span>
          <input
            type="number"
            name="householdSize"
            min={1}
            max={20}
            placeholder="No change"
            className={selectClass}
          />
        </label>
      </fieldset>

      {consideringActions.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">
            Did you adopt any of these this week?
          </legend>
          {consideringActions.map((a) => (
            <label key={a.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                name="adopted"
                value={a.id}
                className="h-4 w-4"
              />
              <span className="text-sm">{a.title}</span>
            </label>
          ))}
        </fieldset>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={submitting}>
        {submitting ? "Saving…" : "Save check-in & update my estimate"}
      </Button>
    </form>
  );
}
