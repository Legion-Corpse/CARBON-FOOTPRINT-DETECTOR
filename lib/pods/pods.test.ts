import { describe, it, expect } from "vitest";
import { generateInviteCode, normaliseCode, isValidCodeFormat } from "./index";

const VALID_CHARS = new Set("ABCDEFGHJKLMNPQRSTUVWXYZ23456789".split(""));

describe("generateInviteCode", () => {
  it("produces a 6-character string", () => {
    const code = generateInviteCode();
    expect(code).toHaveLength(6);
  });

  it("uses only the allowed character set (no 0, O, 1, I)", () => {
    // Generate a batch to exercise randomness.
    for (let i = 0; i < 200; i++) {
      const code = generateInviteCode();
      for (const ch of code) {
        expect(VALID_CHARS.has(ch), `unexpected char '${ch}' in code '${code}'`).toBe(true);
      }
    }
  });

  it("produces different codes across calls (collision test over 50 pairs)", () => {
    const codes = new Set(Array.from({ length: 50 }, generateInviteCode));
    // Probability of a collision in 50 codes from a 32^6 space is negligible.
    expect(codes.size).toBeGreaterThan(40);
  });
});

describe("normaliseCode", () => {
  it("uppercases and strips whitespace", () => {
    expect(normaliseCode("  abc 123  ")).toBe("ABC123");
  });

  it("handles already-normalised input unchanged", () => {
    expect(normaliseCode("XYZ234")).toBe("XYZ234");
  });
});

describe("isValidCodeFormat", () => {
  it("accepts a valid 6-char code", () => {
    expect(isValidCodeFormat("ABC234")).toBe(true);
  });

  it("rejects codes with forbidden chars (0, O, 1, I)", () => {
    expect(isValidCodeFormat("ABC01I")).toBe(false);
    expect(isValidCodeFormat("OAAAAA")).toBe(false);
  });

  it("rejects codes that are too short or too long", () => {
    expect(isValidCodeFormat("ABCD")).toBe(false);
    expect(isValidCodeFormat("ABCDEFG")).toBe(false);
  });

  it("rejects lowercase", () => {
    expect(isValidCodeFormat("abcdef")).toBe(false);
  });
});
