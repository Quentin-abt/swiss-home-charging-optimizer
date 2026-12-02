import type { Assumptions, UserInputs } from "./types";

/**
 * Inputs of the reference cases of docs/calculation-model.md. They are used
 * by the engine tests and by the worked example of the methodology page, so
 * both always show the same case. Values are written out explicitly (not
 * taken from the defaults), because the reference cases must not change when
 * a default value is updated.
 */

/** Assumptions common to all reference cases (example home price incl. VAT). */
export const REFERENCE_ASSUMPTIONS: Assumptions = {
  prices: { home: 0.27, work: 0, publicAC: 0.5, publicDC: 0.59 },
  efficiencies: { ac: 0.89, dc: 0.95 },
  smartChargingReduction: 0.2,
};

/** Case A: tenant, public charging only. */
export const CASE_A: UserInputs = {
  kmPerYear: 15_000,
  consumptionKWhPer100km: 17,
  shares: { home: 0, work: 0, publicAC: 0.7, publicDC: 0.3 },
  monthlySurcharge: 0,
};
