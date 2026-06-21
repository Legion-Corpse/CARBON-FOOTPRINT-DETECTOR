import { describe, it, expect } from "vitest";
import { profileToTags, isFeasible, scoreCard, rankActions } from "./index";
import type { ActionCardInput } from "./types";
import type { ProfileInput } from "@/lib/estimate/types";

const renterNoCar: ProfileInput = {
  region: "IN",
  housingType: "rent",
  householdSize: 2,
  primaryTransportMode: "public_transit",
  hasVehicleAccess: false,
  dietPattern: "average",
  budgetTier: "low",
};

const ownerWithCarHighBudget: ProfileInput = {
  region: "IN",
  housingType: "own",
  householdSize: 3,
  primaryTransportMode: "car_petrol",
  hasVehicleAccess: true,
  dietPattern: "heavy_meat",
  budgetTier: "high",
};

function card(p: Partial<ActionCardInput> & Pick<ActionCardInput, "id" | "feasibilityTags">): ActionCardInput {
  return {
    title: p.id,
    category: "test",
    estimatedImpactKgCO2e: 1000,
    impactConfidenceLow: 800,
    impactConfidenceHigh: 1200,
    effortLevel: "low",
    source: "PLACEHOLDER",
    verified: false,
    systemicLeverId: null,
    ...p,
  };
}

const solar = card({ id: "solar", feasibilityTags: ["housing:own", "budget:medium"] });
const ev = card({ id: "ev", feasibilityTags: ["vehicle:yes", "budget:high"] });
const greenTariff = card({ id: "green", feasibilityTags: [] });

describe("profileToTags", () => {
  it("emits cumulative budget tags", () => {
    const high = profileToTags(ownerWithCarHighBudget);
    expect(high.has("budget:low")).toBe(true);
    expect(high.has("budget:medium")).toBe(true);
    expect(high.has("budget:high")).toBe(true);

    const low = profileToTags(renterNoCar);
    expect(low.has("budget:low")).toBe(true);
    expect(low.has("budget:medium")).toBe(false);
  });

  it("encodes housing, vehicle, transport, diet", () => {
    const t = profileToTags(renterNoCar);
    expect(t.has("housing:rent")).toBe(true);
    expect(t.has("vehicle:no")).toBe(true);
    expect(t.has("transport:public_transit")).toBe(true);
    expect(t.has("diet:average")).toBe(true);
  });
});

describe("isFeasible", () => {
  it("hides solar from a renter", () => {
    expect(isFeasible(solar, profileToTags(renterNoCar))).toBe(false);
  });

  it("hides EV from a car-less user", () => {
    expect(isFeasible(ev, profileToTags(renterNoCar))).toBe(false);
  });

  it("shows solar + EV to an owner with a car and budget", () => {
    const tags = profileToTags(ownerWithCarHighBudget);
    expect(isFeasible(solar, tags)).toBe(true);
    expect(isFeasible(ev, tags)).toBe(true);
  });

  it("treats an empty-tag card as always feasible", () => {
    expect(isFeasible(greenTariff, profileToTags(renterNoCar))).toBe(true);
  });
});

describe("scoreCard (impact-per-effort)", () => {
  it("rewards low effort over high effort at equal impact", () => {
    const low = card({ id: "l", feasibilityTags: [], effortLevel: "low" });
    const high = card({ id: "h", feasibilityTags: [], effortLevel: "high" });
    expect(scoreCard(low)).toBeGreaterThan(scoreCard(high));
  });
});

describe("rankActions", () => {
  it("filters infeasible cards then orders by impact-per-effort, not raw impact", () => {
    const bigButHard = card({
      id: "big-hard",
      feasibilityTags: [],
      impactConfidenceLow: 1800,
      impactConfidenceHigh: 2200, // midpoint 2000
      effortLevel: "high", // /3 → ~667
    });
    const smallButEasy = card({
      id: "small-easy",
      feasibilityTags: [],
      impactConfidenceLow: 700,
      impactConfidenceHigh: 900, // midpoint 800
      effortLevel: "low", // /1 → 800
    });
    const infeasible = card({ id: "owner-only", feasibilityTags: ["housing:own"] });

    const ranked = rankActions(
      [bigButHard, smallButEasy, infeasible],
      renterNoCar,
    );

    // infeasible (owner-only) excluded for a renter
    expect(ranked.map((r) => r.id)).not.toContain("owner-only");
    // smaller-but-easier ranks ABOVE bigger-but-harder (per effort)
    expect(ranked[0].id).toBe("small-easy");
    expect(ranked[1].id).toBe("big-hard");
  });
});
