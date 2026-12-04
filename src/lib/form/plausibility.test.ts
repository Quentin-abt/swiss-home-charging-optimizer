import { describe, expect, it } from "vitest";

import { isOutsidePlausibleRange, PLAUSIBLE_RANGES } from "./plausibility";

describe("isOutsidePlausibleRange", () => {
  it("accepts values inside the range, bounds included", () => {
    expect(isOutsidePlausibleRange("kmPerYear", 15000)).toBe(false);
    expect(isOutsidePlausibleRange("kmPerYear", 1000)).toBe(false);
    expect(isOutsidePlausibleRange("kmPerYear", 100000)).toBe(false);
    expect(isOutsidePlausibleRange("consumptionKWhPer100km", 10)).toBe(false);
    expect(isOutsidePlausibleRange("consumptionKWhPer100km", 35)).toBe(false);
  });

  it("flags values outside the range (e.g. a missing or extra zero)", () => {
    expect(isOutsidePlausibleRange("kmPerYear", 999)).toBe(true);
    expect(isOutsidePlausibleRange("kmPerYear", 150000)).toBe(true);
    expect(isOutsidePlausibleRange("consumptionKWhPer100km", 1.7)).toBe(true);
    expect(isOutsidePlausibleRange("consumptionKWhPer100km", 170)).toBe(true);
  });

  it("leaves values that are not numbers to the validation", () => {
    expect(isOutsidePlausibleRange("kmPerYear", Number.NaN)).toBe(false);
  });

  it("uses the ranges chosen for the form", () => {
    expect(PLAUSIBLE_RANGES).toEqual({
      kmPerYear: { min: 1000, max: 100000 },
      consumptionKWhPer100km: { min: 10, max: 35 },
    });
  });
});
