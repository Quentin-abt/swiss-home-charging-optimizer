import { expect } from "vitest";

/** Tolerance agreed for comparing with reference values, in CHF. */
export const TOLERANCE_CHF = 0.01;

/** Asserts that `actual` is within 0.01 of `expected`. */
export function expectWithinTolerance(actual: number, expected: number) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(TOLERANCE_CHF);
}

// Reference case inputs live in reference-cases.ts (also used by the UI).
export { CASE_A, REFERENCE_ASSUMPTIONS } from "./reference-cases";
