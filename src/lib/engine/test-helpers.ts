import { expect } from "vitest";

import { DEFAULT_ASSUMPTIONS } from "./constants";
import type { Assumptions, UserInputs } from "./types";

/** Tolerance agreed for comparing with reference values, in CHF. */
export const TOLERANCE_CHF = 0.01;

/** Asserts that `actual` is within 0.01 of `expected`. */
export function expectWithinTolerance(actual: number, expected: number) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(TOLERANCE_CHF);
}

/**
 * Common assumptions of the reference test cases (docs/calculation-model.md):
 * example home price 0.27 CHF/kWh, other values are the defaults.
 */
export const REFERENCE_ASSUMPTIONS: Assumptions = {
  ...DEFAULT_ASSUMPTIONS,
  prices: { home: 0.27, work: 0, publicAC: 0.5, publicDC: 0.59 },
  efficiencies: { ac: 0.89, dc: 0.95 },
};

/** Case A inputs: tenant, public charging only. */
export const CASE_A: UserInputs = {
  kmPerYear: 15_000,
  consumptionKWhPer100km: 17,
  shares: { home: 0, work: 0, publicAC: 0.7, publicDC: 0.3 },
  monthlySurcharge: 0,
};
