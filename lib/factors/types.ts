// Minimal shape of an emission factor the estimate layer needs. Kept separate
// from the Prisma model so the calc engine stays pure and DB-free (testable).
export interface FactorRow {
  category: string;
  subcategory: string | null;
  region: string;
  kgCO2ePerUnit: number;
  unit: string;
  confidenceLow: number;
  confidenceHigh: number;
  source: string;
  verified: boolean;
}

// A lookup never silently returns a number. Callers must handle every case —
// in particular `unverified` and `missing` must NOT be rendered as accurate.
export type FactorLookup =
  | { status: "verified"; factor: FactorRow }
  | { status: "unverified"; factor: FactorRow }
  | { status: "missing"; category: string; subcategory: string; region: string };
