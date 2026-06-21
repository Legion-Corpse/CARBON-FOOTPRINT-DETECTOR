import type { ProfileInput } from "@/lib/estimate/types";
import type { ActionCardInput, RankedAction } from "./types";

export type { ActionCardInput, RankedAction } from "./types";

const EFFORT_WEIGHT: Record<ActionCardInput["effortLevel"], number> = {
  low: 1,
  medium: 2,
  high: 3,
};

/**
 * Derive the set of feasibility tags a profile satisfies. An ActionCard is shown
 * only if ALL of its feasibilityTags are in this set (see `isFeasible`).
 *
 * Budget is CUMULATIVE: a high-budget user also satisfies medium and low, so a
 * card tagged `budget:medium` is feasible for medium and high users but not low.
 */
export function profileToTags(profile: ProfileInput): Set<string> {
  const tags = new Set<string>();
  tags.add(`housing:${profile.housingType}`);
  tags.add(`vehicle:${profile.hasVehicleAccess ? "yes" : "no"}`);
  tags.add(`transport:${profile.primaryTransportMode}`);
  tags.add(`diet:${profile.dietPattern}`);

  const budgetLadder = ["low", "medium", "high"];
  const idx = budgetLadder.indexOf(profile.budgetTier);
  for (let i = 0; i <= idx; i++) {
    tags.add(`budget:${budgetLadder[i]}`);
  }
  return tags;
}

/** A card is feasible only when every required tag is satisfied. Empty = always. */
export function isFeasible(card: ActionCardInput, tags: Set<string>): boolean {
  return card.feasibilityTags.every((t) => tags.has(t));
}

/** Impact-per-effort score: impact midpoint divided by effort weight. */
export function scoreCard(card: ActionCardInput): number {
  const midpoint =
    (card.impactConfidenceLow + card.impactConfidenceHigh) / 2;
  return midpoint / EFFORT_WEIGHT[card.effortLevel];
}

/**
 * Filter cards by feasibility FIRST, then rank by impact-per-effort (not raw
 * impact). This ordering is the whole point: never suggest something the user
 * can't do, and reward high-impact-low-effort over high-impact-high-effort.
 */
export function rankActions(
  cards: ActionCardInput[],
  profile: ProfileInput,
): RankedAction[] {
  const tags = profileToTags(profile);
  return cards
    .filter((c) => isFeasible(c, tags))
    .map((c) => ({ ...c, score: scoreCard(c) }))
    .sort((a, b) => b.score - a.score);
}
