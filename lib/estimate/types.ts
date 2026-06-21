import type { FactorRow } from "@/lib/factors/types";

// The subset of a BaselineProfile the estimate engine consumes. Decoupled from
// Prisma so the engine is a pure function (DB-free, fully unit-testable).
export interface ProfileInput {
  region: string;
  housingType: "rent" | "own" | "other";
  householdSize: number;
  primaryTransportMode: string;
  hasVehicleAccess: boolean;
  dietPattern: string;
  budgetTier: "low" | "medium" | "high";
}

// A single category's contribution. NOTE: even when a number is available it
// carries `verified` — the UI must render unverified numbers with a badge, never
// as accurate. When `available` is false the factor was missing: no number.
export interface CategoryEstimate {
  category: string;
  available: boolean;
  verified: boolean;
  low: number | null;
  high: number | null;
  unit: string | null;
  source: string | null;
  note?: string;
}

export interface BaselineEstimate {
  categories: CategoryEstimate[];
  // Total is itself a range. Null when no category produced a number.
  total: { low: number; high: number } | null;
  // True only when every contributing category is verified AND none are missing.
  allVerified: boolean;
  // True when at least one category factor was missing (total is partial).
  incomplete: boolean;
}

export type { FactorRow };
