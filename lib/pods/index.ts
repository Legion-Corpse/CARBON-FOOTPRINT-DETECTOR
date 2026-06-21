/**
 * Pod invite-code utilities.
 *
 * Codes are 6 characters of [A-Z2-9] (no 0/O/1/I to avoid visual confusion).
 * They are case-insensitive on input (normalise to upper-case before lookup).
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

/** Generate a single random invite code. */
export function generateInviteCode(): string {
  const chars: string[] = [];
  for (let i = 0; i < CODE_LENGTH; i++) {
    chars.push(ALPHABET[Math.floor(Math.random() * ALPHABET.length)]);
  }
  return chars.join("");
}

/** Normalise user-entered code: strip whitespace, uppercase. */
export function normaliseCode(raw: string): string {
  return raw.replace(/\s/g, "").toUpperCase();
}

/** Validate that a string looks like a well-formed invite code. */
export function isValidCodeFormat(code: string): boolean {
  // Same char set as ALPHABET: A-Z minus I and O, plus 2-9.
  return /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(code);
}

