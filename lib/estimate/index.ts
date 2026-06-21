import { lookupFactor } from "@/lib/factors";
import type { FactorRow } from "@/lib/factors/types";
import type {
  ProfileInput,
  CategoryEstimate,
  BaselineEstimate,
} from "./types";

export type {
  ProfileInput,
  CategoryEstimate,
  BaselineEstimate,
} from "./types";

// Which factor (category, subcategory) each profile attribute maps to, and how
// the household figure is allocated to the individual.
interface CategoryPlan {
  category: string;
  subcategory: (p: ProfileInput) => string;
  // Allocate the looked-up factor to a per-person annual figure.
  allocate: (value: number, p: ProfileInput) => number;
}

const CATEGORY_PLANS: CategoryPlan[] = [
  {
    category: "electricity",
    subcategory: () => "grid_IN_household",
    // Household-year factor → personal share.
    allocate: (value, p) => value / Math.max(1, p.householdSize),
  },
  {
    category: "transport",
    subcategory: (p) => p.primaryTransportMode,
    allocate: (value) => value, // already per person-year
  },
  {
    category: "diet",
    subcategory: (p) => p.dietPattern,
    allocate: (value) => value, // already per person-year
  },
];

/**
 * Compute a baseline footprint estimate from a profile and a factor set.
 *
 * Pure function. Every category result is a range, never a point value, and
 * carries `verified`/`available` so the UI can refuse to present unverified or
 * missing data as accurate.
 */
export function computeBaseline(
  profile: ProfileInput,
  factors: FactorRow[],
): BaselineEstimate {
  const categories: CategoryEstimate[] = CATEGORY_PLANS.map((plan) => {
    const sub = plan.subcategory(profile);
    const result = lookupFactor(factors, plan.category, sub, profile.region);

    if (result.status === "missing") {
      return {
        category: plan.category,
        available: false,
        verified: false,
        low: null,
        high: null,
        unit: null,
        source: null,
        note: `No factor for "${sub}" in region ${profile.region}.`,
      };
    }

    const f = result.factor;
    return {
      category: plan.category,
      available: true,
      verified: result.status === "verified",
      low: round(plan.allocate(f.confidenceLow, profile)),
      high: round(plan.allocate(f.confidenceHigh, profile)),
      unit: "kgCO2e/year",
      source: f.source,
    };
  });

  const available = categories.filter((c) => c.available);
  const total =
    available.length > 0
      ? {
          low: round(available.reduce((s, c) => s + (c.low ?? 0), 0)),
          high: round(available.reduce((s, c) => s + (c.high ?? 0), 0)),
        }
      : null;

  const incomplete = categories.some((c) => !c.available);
  const allVerified = categories.every((c) => c.available && c.verified);

  return { categories, total, allVerified, incomplete };
}

function round(n: number): number {
  return Math.round(n);
}
