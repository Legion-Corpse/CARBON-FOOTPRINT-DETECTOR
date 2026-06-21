import { describe, it, expect } from "vitest";
import { lookupFactor } from "./index";
import type { FactorRow } from "./types";

const factors: FactorRow[] = [
  {
    category: "diet",
    subcategory: "vegan",
    region: "IN",
    kgCO2ePerUnit: 650,
    unit: "person-year",
    confidenceLow: 400,
    confidenceHigh: 950,
    source: "verified source",
    verified: true,
  },
  {
    category: "transport",
    subcategory: "car_petrol",
    region: "IN",
    kgCO2ePerUnit: 2100,
    unit: "person-year",
    confidenceLow: 1400,
    confidenceHigh: 3000,
    source: "PLACEHOLDER",
    verified: false,
  },
];

describe("lookupFactor", () => {
  it("returns verified when the factor exists and is verified", () => {
    const r = lookupFactor(factors, "diet", "vegan", "IN");
    expect(r.status).toBe("verified");
  });

  it("returns unverified (never a bare number) for placeholder factors", () => {
    const r = lookupFactor(factors, "transport", "car_petrol", "IN");
    expect(r.status).toBe("unverified");
  });

  it("returns missing when no factor matches", () => {
    const r = lookupFactor(factors, "diet", "vegan", "US");
    expect(r.status).toBe("missing");
  });

  it("is region-aware: same subcategory, different region is missing", () => {
    const r = lookupFactor(factors, "transport", "car_petrol", "DE");
    expect(r.status).toBe("missing");
  });
});
