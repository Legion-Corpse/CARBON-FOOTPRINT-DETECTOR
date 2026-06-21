// India (region "IN") emission-factor STUBS.
//
// ⚠️  EVERY value here is a PLACEHOLDER. `verified: false` on all rows.
// These exist so the Phase 1 flow has structure to render — the UI treats any
// unverified factor as "needs review" and never shows it as an accurate number.
//
// Before this app goes near real users, replace each value + source with a
// verified figure (suggested India sources: CEA "CO2 Baseline Database for the
// Indian Power Sector", India GHG Program, IPCC EFDB, peer-reviewed LCA studies).

export interface FactorSeed {
  category: string;
  subcategory: string;
  region: string;
  kgCO2ePerUnit: number;
  unit: string;
  confidenceLow: number;
  confidenceHigh: number;
  source: string;
  verified: boolean;
}

const PLACEHOLDER =
  "PLACEHOLDER — UNVERIFIED. Replace with a cited India factor before production.";

export const indiaFactors: FactorSeed[] = [
  // --- Electricity (household, annual) ---
  {
    category: "electricity",
    subcategory: "grid_IN_household",
    region: "IN",
    kgCO2ePerUnit: 2400,
    unit: "household-year",
    confidenceLow: 1600,
    confidenceHigh: 3400,
    source: PLACEHOLDER,
    verified: false,
  },

  // --- Transport (per person, annual) — keyed by primaryTransportMode ---
  {
    category: "transport",
    subcategory: "car_petrol",
    region: "IN",
    kgCO2ePerUnit: 2100,
    unit: "person-year",
    confidenceLow: 1400,
    confidenceHigh: 3000,
    source: PLACEHOLDER,
    verified: false,
  },
  {
    category: "transport",
    subcategory: "two_wheeler",
    region: "IN",
    kgCO2ePerUnit: 700,
    unit: "person-year",
    confidenceLow: 450,
    confidenceHigh: 1100,
    source: PLACEHOLDER,
    verified: false,
  },
  {
    category: "transport",
    subcategory: "public_transit",
    region: "IN",
    kgCO2ePerUnit: 350,
    unit: "person-year",
    confidenceLow: 200,
    confidenceHigh: 600,
    source: PLACEHOLDER,
    verified: false,
  },
  {
    category: "transport",
    subcategory: "walk_cycle",
    region: "IN",
    kgCO2ePerUnit: 0,
    unit: "person-year",
    confidenceLow: 0,
    confidenceHigh: 50,
    source: PLACEHOLDER,
    verified: false,
  },

  // --- Diet (per person, annual) — keyed by dietPattern ---
  {
    category: "diet",
    subcategory: "heavy_meat",
    region: "IN",
    kgCO2ePerUnit: 1800,
    unit: "person-year",
    confidenceLow: 1300,
    confidenceHigh: 2500,
    source: PLACEHOLDER,
    verified: false,
  },
  {
    category: "diet",
    subcategory: "average",
    region: "IN",
    kgCO2ePerUnit: 1200,
    unit: "person-year",
    confidenceLow: 800,
    confidenceHigh: 1700,
    source: PLACEHOLDER,
    verified: false,
  },
  {
    category: "diet",
    subcategory: "vegetarian",
    region: "IN",
    kgCO2ePerUnit: 900,
    unit: "person-year",
    confidenceLow: 600,
    confidenceHigh: 1300,
    source: PLACEHOLDER,
    verified: false,
  },
  {
    category: "diet",
    subcategory: "vegan",
    region: "IN",
    kgCO2ePerUnit: 650,
    unit: "person-year",
    confidenceLow: 400,
    confidenceHigh: 950,
    source: PLACEHOLDER,
    verified: false,
  },
];
