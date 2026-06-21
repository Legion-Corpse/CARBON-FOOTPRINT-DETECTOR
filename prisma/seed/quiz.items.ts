// Misperception-quiz items: 7 common actions the user ranks by impact, then we
// reveal the actual ranking. The ranking direction here (1 = highest impact)
// follows the relative ordering in Wynes & Nicholas (2017), "The climate
// mitigation gap", Environmental Research Letters 12:074024.
//
// `verified: false` until the ordering is reviewed/adapted for the IN context —
// the magnitudes are region-sensitive even where the ordering is robust.

export interface QuizItemSeed {
  actionDescription: string;
  actualImpactRank: number; // 1 = highest impact
  source: string;
  verified: boolean;
}

const SOURCE =
  "Wynes & Nicholas (2017), Environmental Research Letters 12:074024 — https://doi.org/10.1088/1748-9326/aa7541 (ordering pending IN-region review)";

export const quizItems: QuizItemSeed[] = [
  {
    actionDescription: "Live without a car",
    actualImpactRank: 1,
    source: SOURCE,
    verified: false,
  },
  {
    actionDescription: "Avoid one long-haul return flight each year",
    actualImpactRank: 2,
    source: SOURCE,
    verified: false,
  },
  {
    actionDescription: "Switch to a plant-based diet",
    actualImpactRank: 3,
    source: SOURCE,
    verified: false,
  },
  {
    actionDescription: "Switch your home to renewable electricity",
    actualImpactRank: 4,
    source: SOURCE,
    verified: false,
  },
  {
    actionDescription: "Replace all home light bulbs with LEDs",
    actualImpactRank: 5,
    source: SOURCE,
    verified: false,
  },
  {
    actionDescription: "Recycle household waste diligently",
    actualImpactRank: 6,
    source: SOURCE,
    verified: false,
  },
  {
    actionDescription: "Use reusable shopping bags",
    actualImpactRank: 7,
    source: SOURCE,
    verified: false,
  },
];
