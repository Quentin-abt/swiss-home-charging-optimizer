import { describe, expect, it } from "vitest";

import { calculate, costByLocation } from "./calculate";
import {
  CASE_A,
  expectWithinTolerance,
  REFERENCE_ASSUMPTIONS,
} from "./test-helpers";
import type { UserInputs } from "./types";

// Expected values are copied from docs/calculation-model.md ("Reference test
// cases"). They were computed independently of this code: never derive them
// from the engine's formulas.

describe("case A: tenant, public charging only", () => {
  const result = calculate(CASE_A, REFERENCE_ASSUMPTIONS);

  it("computes the energy needed", () => {
    expectWithinTolerance(result.energyNeededKWh, 2550);
  });

  it("computes S1 (current situation)", () => {
    expectWithinTolerance(result.currentSituation.annualCost, 1477.91);
    expectWithinTolerance(result.currentSituation.costPer100km, 9.85);
    expect(result.currentSituation.savings).toBe(0);
  });

  it("computes S2 (home charger, standard tariff)", () => {
    expectWithinTolerance(result.homeChargerStandard.energyCost, 773.6);
    expectWithinTolerance(result.homeChargerStandard.annualCost, 773.6);
    expectWithinTolerance(result.homeChargerStandard.costPer100km, 5.16);
    expectWithinTolerance(result.homeChargerStandard.savings, 704.32);
  });

  it("computes the max worthwhile surcharge", () => {
    expectWithinTolerance(result.maxWorthwhileSurcharge, 58.69);
  });
});

describe("case B: tenant, mostly at work", () => {
  const caseB: UserInputs = {
    kmPerYear: 12_000,
    consumptionKWhPer100km: 17,
    shares: { home: 0, work: 0.6, publicAC: 0.3, publicDC: 0.1 },
    monthlySurcharge: 0,
  };
  const result = calculate(caseB, REFERENCE_ASSUMPTIONS);

  it("computes the energy needed", () => {
    expectWithinTolerance(result.energyNeededKWh, 2040);
  });

  it("computes S1 (current situation)", () => {
    expectWithinTolerance(result.currentSituation.annualCost, 470.51);
    expectWithinTolerance(result.currentSituation.costPer100km, 3.92);
  });

  it("computes S2 (home charger, standard tariff)", () => {
    expectWithinTolerance(result.homeChargerStandard.energyCost, 247.55);
    expectWithinTolerance(result.homeChargerStandard.annualCost, 247.55);
    expectWithinTolerance(result.homeChargerStandard.costPer100km, 2.06);
    expectWithinTolerance(result.homeChargerStandard.savings, 222.96);
  });

  it("computes the max worthwhile surcharge", () => {
    expectWithinTolerance(result.maxWorthwhileSurcharge, 18.58);
  });
});

describe("case C: charger not worth it", () => {
  const result = calculate(
    { ...CASE_A, monthlySurcharge: 80 },
    REFERENCE_ASSUMPTIONS,
  );

  it("keeps S1 unchanged (no surcharge in S1)", () => {
    expectWithinTolerance(result.energyNeededKWh, 2550);
    expectWithinTolerance(result.currentSituation.annualCost, 1477.91);
    expectWithinTolerance(result.currentSituation.costPer100km, 9.85);
  });

  it("adds 12 × F to S2", () => {
    expectWithinTolerance(result.homeChargerStandard.energyCost, 773.6);
    expectWithinTolerance(result.homeChargerStandard.annualCost, 1733.6);
    expectWithinTolerance(result.homeChargerStandard.costPer100km, 11.56);
    expectWithinTolerance(result.homeChargerStandard.savings, -255.68);
  });

  it("keeps the max worthwhile surcharge below F", () => {
    expectWithinTolerance(result.maxWorthwhileSurcharge, 58.69);
  });
});

describe("case A-S3: smart charging", () => {
  it("returns a range when the smart-charging price is unknown", () => {
    const { homeChargerSmart } = calculate(CASE_A, REFERENCE_ASSUMPTIONS);

    expect(homeChargerSmart.kind).toBe("estimate");
    if (homeChargerSmart.kind !== "estimate") return;
    const { range } = homeChargerSmart;
    expectWithinTolerance(range.annualCost.min, 618.88);
    expectWithinTolerance(range.annualCost.max, 773.6);
    expectWithinTolerance(range.costPer100km.min, 4.13);
    expectWithinTolerance(range.costPer100km.max, 5.16);
    expectWithinTolerance(range.savings.min, 704.32);
    expectWithinTolerance(range.savings.max, 859.04);
  });

  it("returns a single value when the smart-charging price is known", () => {
    const { homeChargerSmart } = calculate(
      { ...CASE_A, smartChargingPrice: 0.2 },
      REFERENCE_ASSUMPTIONS,
    );

    expect(homeChargerSmart.kind).toBe("exact");
    if (homeChargerSmart.kind !== "exact") return;
    const { result } = homeChargerSmart;
    expectWithinTolerance(result.annualCost, 573.03);
    expectWithinTolerance(result.costPer100km, 3.82);
    expectWithinTolerance(result.savings, 904.88);
  });
});

describe("costByLocation", () => {
  it("splits case A's S1 energy cost by location (formula 2)", () => {
    // 2550 × 0.7 × 0.50 / 0.89 = 1002.81 and 2550 × 0.3 × 0.59 / 0.95 = 475.11
    // (computed by hand); together they give S1 = 1477.91.
    const costs = costByLocation(
      2550,
      CASE_A.shares,
      REFERENCE_ASSUMPTIONS.prices,
      REFERENCE_ASSUMPTIONS.efficiencies,
    );
    expectWithinTolerance(costs.publicAC, 1002.81);
    expectWithinTolerance(costs.publicDC, 475.11);
    expect(costs.home).toBe(0);
    expect(costs.work).toBe(0);
  });
});
