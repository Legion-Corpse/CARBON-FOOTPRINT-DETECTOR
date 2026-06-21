import type { FactorRow, FactorLookup } from "./types";

export type { FactorRow, FactorLookup } from "./types";

/**
 * Region-aware factor lookup. Pure — operates over an in-memory factor set so
 * it can be unit-tested without a DB.
 *
 * Returns a typed result that forces callers to handle the "missing" and
 * "unverified" cases explicitly. There is no code path that turns an
 * unverified/missing factor into a bare number.
 */
export function lookupFactor(
  factors: FactorRow[],
  category: string,
  subcategory: string,
  region: string,
): FactorLookup {
  const match = factors.find(
    (f) =>
      f.category === category &&
      f.subcategory === subcategory &&
      f.region === region,
  );

  if (!match) {
    return { status: "missing", category, subcategory, region };
  }

  return match.verified
    ? { status: "verified", factor: match }
    : { status: "unverified", factor: match };
}
