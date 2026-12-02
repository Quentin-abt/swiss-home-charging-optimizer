import type { Assumptions, ChargingLocation, UserInputs } from "./types";

/**
 * Validation error codes. The engine returns codes, not sentences: the UI
 * translates them via messages/*.json, so the engine stays language-free.
 */
export type ValidationCode =
  /** NaN or ±Infinity. */
  | "NOT_A_FINITE_NUMBER"
  /** A value that must be ≥ 0 is negative. */
  | "NEGATIVE_VALUE"
  /** km per year or consumption is 0 (the model divides by `D / 100`). */
  | "ZERO_VALUE"
  /** Charging shares do not add up to 1 (100%). */
  | "SHARES_NOT_100_PERCENT"
  /** An efficiency is not in the interval (0, 1]. */
  | "EFFICIENCY_OUT_OF_RANGE"
  /** The smart-charging reduction is not in the interval [0, 1]. */
  | "REDUCTION_OUT_OF_RANGE";

export interface ValidationIssue {
  /** Path of the invalid field, e.g. "kmPerYear" or "shares.home". */
  field: string;
  code: ValidationCode;
}

/** Thrown by `calculate` when inputs are invalid; lists every issue. */
export class EngineValidationError extends Error {
  readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    super(
      `Invalid engine input: ${issues.map((i) => `${i.field} (${i.code})`).join(", ")}`,
    );
    this.name = "EngineValidationError";
    this.issues = issues;
  }
}

/**
 * Tolerance when checking that shares sum to 1. Floating-point sums are not
 * exact (0.7 + 0.2 + 0.1 = 0.9999999999999999), so an exact comparison would
 * reject valid inputs.
 */
export const SHARES_SUM_TOLERANCE = 1e-9;

const LOCATIONS: ChargingLocation[] = ["home", "work", "publicAC", "publicDC"];

/** Checks a value that must be a finite number ≥ 0. Returns an issue or null. */
function checkNonNegative(
  field: string,
  value: number,
): ValidationIssue | null {
  if (!Number.isFinite(value)) return { field, code: "NOT_A_FINITE_NUMBER" };
  if (value < 0) return { field, code: "NEGATIVE_VALUE" };
  return null;
}

/** Checks a value that must be a finite number > 0. */
function checkPositive(field: string, value: number): ValidationIssue | null {
  const issue = checkNonNegative(field, value);
  if (issue) return issue;
  if (value === 0) return { field, code: "ZERO_VALUE" };
  return null;
}

/** Checks a value that must be in [min, max] (or (min, max] if `minExclusive`). */
function checkInRange(
  field: string,
  value: number,
  code: ValidationCode,
  {
    min,
    max,
    minExclusive,
  }: { min: number; max: number; minExclusive: boolean },
): ValidationIssue | null {
  if (!Number.isFinite(value)) return { field, code: "NOT_A_FINITE_NUMBER" };
  const aboveMin = minExclusive ? value > min : value >= min;
  if (!aboveMin || value > max) return { field, code };
  return null;
}

/**
 * Validates user inputs and assumptions. Returns every issue found (an empty
 * array means the inputs are valid), so a form can show all errors at once.
 */
export function validateInputs(
  inputs: UserInputs,
  assumptions: Assumptions,
): ValidationIssue[] {
  const issues: (ValidationIssue | null)[] = [
    checkPositive("kmPerYear", inputs.kmPerYear),
    checkPositive("consumptionKWhPer100km", inputs.consumptionKWhPer100km),
    checkNonNegative("monthlySurcharge", inputs.monthlySurcharge),
  ];

  if (inputs.smartChargingPrice !== undefined) {
    issues.push(
      checkNonNegative("smartChargingPrice", inputs.smartChargingPrice),
    );
  }

  const shareIssues = LOCATIONS.map((location) =>
    checkNonNegative(`shares.${location}`, inputs.shares[location]),
  );
  issues.push(...shareIssues);
  // The sum is only meaningful when every share is itself valid.
  if (shareIssues.every((issue) => issue === null)) {
    const sum = LOCATIONS.reduce((total, l) => total + inputs.shares[l], 0);
    if (Math.abs(sum - 1) > SHARES_SUM_TOLERANCE) {
      issues.push({ field: "shares", code: "SHARES_NOT_100_PERCENT" });
    }
  }

  for (const location of LOCATIONS) {
    issues.push(
      checkNonNegative(`prices.${location}`, assumptions.prices[location]),
    );
  }

  for (const type of ["ac", "dc"] as const) {
    issues.push(
      checkInRange(
        `efficiencies.${type}`,
        assumptions.efficiencies[type],
        "EFFICIENCY_OUT_OF_RANGE",
        { min: 0, max: 1, minExclusive: true },
      ),
    );
  }

  issues.push(
    checkInRange(
      "smartChargingReduction",
      assumptions.smartChargingReduction,
      "REDUCTION_OUT_OF_RANGE",
      { min: 0, max: 1, minExclusive: false },
    ),
  );

  return issues.filter((issue): issue is ValidationIssue => issue !== null);
}
