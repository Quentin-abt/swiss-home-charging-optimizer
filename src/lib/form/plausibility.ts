/**
 * Plausible ranges of the main answers, chosen by the project owner
 * (2026-12-04) to catch typing slips such as a missing or extra zero. A
 * value outside its range only shows a warning: the calculation still runs.
 */
export const PLAUSIBLE_RANGES = {
  kmPerYear: { min: 1_000, max: 100_000 },
  consumptionKWhPer100km: { min: 10, max: 35 },
} as const;

export type PlausibleField = keyof typeof PLAUSIBLE_RANGES;

/**
 * True when a typed value is a number outside the plausible range (bounds
 * included in the range). A value that is not a number is left to the
 * validation errors.
 */
export function isOutsidePlausibleRange(
  field: PlausibleField,
  value: number,
): boolean {
  const { min, max } = PLAUSIBLE_RANGES[field];
  return Number.isFinite(value) && (value < min || value > max);
}
