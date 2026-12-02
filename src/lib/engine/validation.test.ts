import { describe, expect, it } from "vitest";

import { calculate } from "./calculate";
import { DEFAULT_ASSUMPTIONS } from "./constants";
import { CASE_A } from "./test-helpers";
import type { Assumptions, UserInputs } from "./types";
import {
  EngineValidationError,
  validateInputs,
  type ValidationIssue,
} from "./validation";

/** Runs validation on case A with some fields overridden. */
function issuesFor(
  inputs: Partial<UserInputs>,
  assumptions: Partial<Assumptions> = {},
): ValidationIssue[] {
  return validateInputs(
    { ...CASE_A, ...inputs },
    { ...DEFAULT_ASSUMPTIONS, ...assumptions },
  );
}

describe("validateInputs", () => {
  it("accepts valid inputs", () => {
    expect(issuesFor({})).toEqual([]);
  });

  it("accepts shares whose floating-point sum is not exactly 1", () => {
    // 0.7 + 0.2 + 0.1 === 0.9999999999999999 in JavaScript.
    expect(
      issuesFor({
        shares: { home: 0, work: 0.7, publicAC: 0.2, publicDC: 0.1 },
      }),
    ).toEqual([]);
  });

  it("rejects shares that do not sum to 100%", () => {
    expect(
      issuesFor({ shares: { home: 0, work: 0, publicAC: 0.7, publicDC: 0.2 } }),
    ).toEqual([{ field: "shares", code: "SHARES_NOT_100_PERCENT" }]);
  });

  it("rejects a negative share (without a redundant sum error)", () => {
    expect(
      issuesFor({
        shares: { home: -0.1, work: 0, publicAC: 0.8, publicDC: 0.3 },
      }),
    ).toEqual([{ field: "shares.home", code: "NEGATIVE_VALUE" }]);
  });

  it("rejects zero km per year and zero consumption", () => {
    expect(issuesFor({ kmPerYear: 0, consumptionKWhPer100km: 0 })).toEqual([
      { field: "kmPerYear", code: "ZERO_VALUE" },
      { field: "consumptionKWhPer100km", code: "ZERO_VALUE" },
    ]);
  });

  it("rejects negative values", () => {
    expect(
      issuesFor(
        {
          kmPerYear: -1,
          consumptionKWhPer100km: -17,
          monthlySurcharge: -5,
          smartChargingPrice: -0.1,
        },
        { prices: { ...DEFAULT_ASSUMPTIONS.prices, publicDC: -0.59 } },
      ),
    ).toEqual([
      { field: "kmPerYear", code: "NEGATIVE_VALUE" },
      { field: "consumptionKWhPer100km", code: "NEGATIVE_VALUE" },
      { field: "monthlySurcharge", code: "NEGATIVE_VALUE" },
      { field: "smartChargingPrice", code: "NEGATIVE_VALUE" },
      { field: "prices.publicDC", code: "NEGATIVE_VALUE" },
    ]);
  });

  it("accepts a smart-charging price above the standard price", () => {
    // A badly used dynamic tariff can cost more: the engine must show it.
    expect(issuesFor({ smartChargingPrice: 0.5 })).toEqual([]);
  });

  it("rejects values that are not finite numbers", () => {
    expect(
      issuesFor({ kmPerYear: Number.NaN, monthlySurcharge: Infinity }),
    ).toEqual([
      { field: "kmPerYear", code: "NOT_A_FINITE_NUMBER" },
      { field: "monthlySurcharge", code: "NOT_A_FINITE_NUMBER" },
    ]);
  });

  it("rejects efficiencies outside (0, 1]", () => {
    expect(issuesFor({}, { efficiencies: { ac: 0, dc: 1.2 } })).toEqual([
      { field: "efficiencies.ac", code: "EFFICIENCY_OUT_OF_RANGE" },
      { field: "efficiencies.dc", code: "EFFICIENCY_OUT_OF_RANGE" },
    ]);
  });

  it("accepts an efficiency of exactly 1", () => {
    expect(issuesFor({}, { efficiencies: { ac: 1, dc: 1 } })).toEqual([]);
  });

  it("rejects a smart-charging reduction outside [0, 1]", () => {
    expect(issuesFor({}, { smartChargingReduction: 1.5 })).toEqual([
      { field: "smartChargingReduction", code: "REDUCTION_OUT_OF_RANGE" },
    ]);
    expect(issuesFor({}, { smartChargingReduction: Number.NaN })).toEqual([
      { field: "smartChargingReduction", code: "NOT_A_FINITE_NUMBER" },
    ]);
  });
});

describe("calculate with invalid inputs", () => {
  it("throws an EngineValidationError listing every issue", () => {
    const invalid = { ...CASE_A, kmPerYear: 0, monthlySurcharge: -1 };

    expect(() => calculate(invalid, DEFAULT_ASSUMPTIONS)).toThrow(
      EngineValidationError,
    );
    try {
      calculate(invalid, DEFAULT_ASSUMPTIONS);
    } catch (error) {
      expect((error as EngineValidationError).issues).toEqual([
        { field: "kmPerYear", code: "ZERO_VALUE" },
        { field: "monthlySurcharge", code: "NEGATIVE_VALUE" },
      ]);
    }
  });
});
