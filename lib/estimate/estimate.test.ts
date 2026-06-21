import { describe, it, expect } from "vitest";
import { computeBaseline } from "./index";
import type { ProfileInput } from "./types";
import type { FactorRow } from "@/lib/factors/types";

const baseProfile: ProfileInput = {
  region: "IN",
  housingType: "rent",
  householdSize: 2,
  primaryTransportMode: "car_petrol",
  hasVehicleAccess: true,
  dietPattern: "vegetarian",
  budgetTier: "medium",
};

function factor(partial: Partial<FactorRow> & Pick<FactorRow, "category" | "subcategory">): FactorRow {
  return {
    region: "IN",
    kgCO2ePerUnit: 1000,
    unit: "person-year",
    confidenceLow: 800,
    confidenceHigh: 1200,
    source: "src",
    verified: true,
    ...partial,
  };
}

const fullFactors: FactorRow[] = [
  factor({
    category: "electricity",
    subcategory: "grid_IN_household",
    unit: "household-year",
    confidenceLow: 1600,
    confidenceHigh: 3400,
  }),
  factor({ category: "transport", subcategory: "car_petrol", confidenceLow: 1400, confidenceHigh: 3000 }),
  factor({ category: "diet", subcategory: "vegetarian", confidenceLow: 600, confidenceHigh: 1300 }),
];

describe("computeBaseline", () => {
  it("returns a range per category, never a bare point value", () => {
    const e = computeBaseline(baseProfile, fullFactors);
    for (const c of e.categories) {
      if (c.available) {
        expect(c.low).not.toBeNull();
        expect(c.high).not.toBeNull();
        expect(c.high!).toBeGreaterThanOrEqual(c.low!);
      }
    }
  });

  it("allocates household electricity by household size", () => {
    const e = computeBaseline(baseProfile, fullFactors);
    const elec = e.categories.find((c) => c.category === "electricity")!;
    // 1600..3400 over a household of 2 → 800..1700 personal share.
    expect(elec.low).toBe(800);
    expect(elec.high).toBe(1700);
  });

  it("totals as a range and marks verified when all factors verified", () => {
    const e = computeBaseline(baseProfile, fullFactors);
    expect(e.total).not.toBeNull();
    expect(e.total!.high).toBeGreaterThan(e.total!.low);
    expect(e.allVerified).toBe(true);
    expect(e.incomplete).toBe(false);
  });

  it("flags unverified when any factor is a placeholder", () => {
    const mixed = fullFactors.map((f) =>
      f.category === "diet" ? { ...f, verified: false } : f,
    );
    const e = computeBaseline(baseProfile, mixed);
    expect(e.allVerified).toBe(false);
    const diet = e.categories.find((c) => c.category === "diet")!;
    expect(diet.verified).toBe(false);
  });

  it("marks the estimate incomplete and excludes missing categories from the total", () => {
    const noDiet = fullFactors.filter((f) => f.category !== "diet");
    const e = computeBaseline(baseProfile, noDiet);
    const diet = e.categories.find((c) => c.category === "diet")!;
    expect(diet.available).toBe(false);
    expect(diet.low).toBeNull();
    expect(e.incomplete).toBe(true);
    // total only sums available categories
    const sumAvailable = e.categories
      .filter((c) => c.available)
      .reduce((s, c) => s + (c.low ?? 0), 0);
    expect(e.total!.low).toBe(sumAvailable);
  });

  it("returns a null total when no factors are available", () => {
    const e = computeBaseline(baseProfile, []);
    expect(e.total).toBeNull();
    expect(e.incomplete).toBe(true);
    expect(e.allVerified).toBe(false);
  });
});
