import type { ProfileInput } from "@/lib/estimate/types";

export type { ProfileInput };

// Minimal ActionCard shape the engine needs. Decoupled from Prisma so ranking
// and filtering stay pure (DB-free, fully unit-testable).
export interface ActionCardInput {
  id: string;
  title: string;
  category: string;
  feasibilityTags: string[];
  estimatedImpactKgCO2e: number;
  impactConfidenceLow: number;
  impactConfidenceHigh: number;
  effortLevel: "low" | "medium" | "high";
  source: string;
  verified: boolean;
  systemicLeverId: string | null;
}

export interface RankedAction extends ActionCardInput {
  // impact-per-effort score; ordering signal, not a headline number.
  score: number;
}
