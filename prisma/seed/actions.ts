// ActionCard + SystemicLever STUBS for the recommendation engine.
//
// ⚠️  Like the emission factors, every impact figure here is a PLACEHOLDER and
// every card is `verified: false`. The UI renders impacts with an "unverified"
// badge. Replace values + sources with cited figures before production.
//
// Ids are explicit + deterministic so re-seeding upserts in place and does not
// break UserAction foreign keys.

const PLACEHOLDER =
  "PLACEHOLDER — UNVERIFIED. Replace with a cited impact estimate before production.";

export interface SystemicLeverSeed {
  id: string;
  title: string;
  description: string;
  actionUrl: string;
  category: string;
}

export interface ActionCardSeed {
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

export const systemicLevers: SystemicLeverSeed[] = [
  {
    id: "lever-grid",
    title: "Push for a cleaner electricity grid",
    description:
      "Individual electricity choices are capped by how dirty the grid is. Ask your representative or DISCOM to expand renewable procurement.",
    actionUrl: "https://example.org/clean-grid-advocacy",
    category: "electricity",
  },
  {
    id: "lever-transit",
    title: "Back better public transit",
    description:
      "Comment on local transit plans or support funding for bus/metro expansion — it makes the low-carbon option viable for everyone.",
    actionUrl: "https://example.org/transit-advocacy",
    category: "transport",
  },
  {
    id: "lever-food",
    title: "Support plant-forward institutional food",
    description:
      "Advocate for plant-forward default menus in workplaces, schools, and canteens — shifts norms beyond your own plate.",
    actionUrl: "https://example.org/food-policy",
    category: "diet",
  },
];

export const actionCards: ActionCardSeed[] = [
  // --- Electricity ---
  {
    id: "action-green-tariff",
    title: "Switch to a green electricity tariff",
    category: "electricity",
    feasibilityTags: [], // available to renters and owners alike
    estimatedImpactKgCO2e: 700,
    impactConfidenceLow: 400,
    impactConfidenceHigh: 1100,
    effortLevel: "low",
    source: PLACEHOLDER,
    verified: false,
    systemicLeverId: "lever-grid",
  },
  {
    id: "action-rooftop-solar",
    title: "Install rooftop solar",
    category: "electricity",
    feasibilityTags: ["housing:own", "budget:medium"], // owners only, not renters
    estimatedImpactKgCO2e: 1500,
    impactConfidenceLow: 900,
    impactConfidenceHigh: 2200,
    effortLevel: "high",
    source: PLACEHOLDER,
    verified: false,
    systemicLeverId: "lever-grid",
  },
  {
    id: "action-efficient-appliances",
    title: "Upgrade to efficient (5-star) appliances",
    category: "electricity",
    feasibilityTags: ["budget:medium"],
    estimatedImpactKgCO2e: 400,
    impactConfidenceLow: 200,
    impactConfidenceHigh: 700,
    effortLevel: "medium",
    source: PLACEHOLDER,
    verified: false,
    systemicLeverId: null,
  },

  // --- Transport ---
  {
    id: "action-ev-switch",
    title: "Switch your car to an EV",
    category: "transport",
    feasibilityTags: ["vehicle:yes", "budget:high"], // car owners with budget only
    estimatedImpactKgCO2e: 1600,
    impactConfidenceLow: 1000,
    impactConfidenceHigh: 2400,
    effortLevel: "high",
    source: PLACEHOLDER,
    verified: false,
    systemicLeverId: "lever-transit",
  },
  {
    id: "action-transit-commute",
    title: "Shift your commute to public transit",
    category: "transport",
    feasibilityTags: ["vehicle:yes"], // only relevant if you currently drive/ride
    estimatedImpactKgCO2e: 900,
    impactConfidenceLow: 500,
    impactConfidenceHigh: 1400,
    effortLevel: "medium",
    source: PLACEHOLDER,
    verified: false,
    systemicLeverId: "lever-transit",
  },
  {
    id: "action-cycle-short-trips",
    title: "Replace short car/bike trips with cycling or walking",
    category: "transport",
    feasibilityTags: ["vehicle:yes"],
    estimatedImpactKgCO2e: 350,
    impactConfidenceLow: 150,
    impactConfidenceHigh: 600,
    effortLevel: "low",
    source: PLACEHOLDER,
    verified: false,
    systemicLeverId: "lever-transit",
  },

  // --- Diet ---
  {
    id: "action-cut-red-meat",
    title: "Move to a plant-forward diet (cut red meat)",
    category: "diet",
    feasibilityTags: ["diet:heavy_meat"], // shown only to heavy meat eaters
    estimatedImpactKgCO2e: 800,
    impactConfidenceLow: 500,
    impactConfidenceHigh: 1200,
    effortLevel: "medium",
    source: PLACEHOLDER,
    verified: false,
    systemicLeverId: "lever-food",
  },
  {
    id: "action-meatfree-days",
    title: "Add two meat-free days a week",
    category: "diet",
    feasibilityTags: ["diet:average"],
    estimatedImpactKgCO2e: 300,
    impactConfidenceLow: 150,
    impactConfidenceHigh: 500,
    effortLevel: "low",
    source: PLACEHOLDER,
    verified: false,
    systemicLeverId: "lever-food",
  },
];
