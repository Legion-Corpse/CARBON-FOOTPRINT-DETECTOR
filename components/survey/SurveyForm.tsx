"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Option values MUST match the factor subcategory keys in
// prisma/seed/factors.india.ts (transport modes, diet patterns).
const TRANSPORT = [
  { value: "car_petrol", label: "Mostly a petrol/diesel car" },
  { value: "two_wheeler", label: "Mostly a two-wheeler" },
  { value: "public_transit", label: "Mostly public transit" },
  { value: "walk_cycle", label: "Mostly walking / cycling" },
];

const DIET = [
  { value: "heavy_meat", label: "Meat with most meals" },
  { value: "average", label: "Mixed / average" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
];

const HOUSING = [
  { value: "rent", label: "Rent" },
  { value: "own", label: "Own" },
  { value: "other", label: "Other" },
];

const BUDGET = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      {children}
    </label>
  );
}

const selectClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SurveyForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const payload = {
      housingType: form.get("housingType"),
      householdSize: Number(form.get("householdSize")),
      primaryTransportMode: form.get("primaryTransportMode"),
      hasVehicleAccess: form.get("hasVehicleAccess") === "on",
      dietPattern: form.get("dietPattern"),
      budgetTier: form.get("budgetTier"),
    };

    const res = await fetch("/api/baseline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setSubmitting(false);
      setError("Could not save your answers. Please try again.");
      return;
    }
    router.push("/results");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="Do you rent or own your home?">
        <select name="housingType" className={selectClass} required defaultValue="">
          <option value="" disabled>
            Select…
          </option>
          {HOUSING.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="How many people live in your household?">
        <input
          type="number"
          name="householdSize"
          min={1}
          max={20}
          defaultValue={1}
          className={cn(selectClass)}
          required
        />
      </Field>

      <Field
        label="How do you usually get around?"
        hint="Pick the mode you use most for everyday travel."
      >
        <select
          name="primaryTransportMode"
          className={selectClass}
          required
          defaultValue=""
        >
          <option value="" disabled>
            Select…
          </option>
          {TRANSPORT.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>

      <label className="flex items-center gap-2">
        <input type="checkbox" name="hasVehicleAccess" className="h-4 w-4" />
        <span className="text-sm">I have access to a private vehicle</span>
      </label>

      <Field label="Which best describes your diet?">
        <select name="dietPattern" className={selectClass} required defaultValue="">
          <option value="" disabled>
            Select…
          </option>
          {DIET.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="Roughly, what is your discretionary spending level?"
        hint="Used only to filter which recommendations are realistic for you — never shown publicly."
      >
        <select name="budgetTier" className={selectClass} required defaultValue="">
          <option value="" disabled>
            Select…
          </option>
          {BUDGET.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={submitting}>
        {submitting ? "Saving…" : "See my baseline estimate"}
      </Button>
    </form>
  );
}
