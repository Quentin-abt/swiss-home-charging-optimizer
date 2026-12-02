import { describe, expect, it } from "vitest";

import { expectWithinTolerance } from "../engine/test-helpers";
import { buildWorkedExample } from "./worked-example";

// The worked example on the methodology page must always match reference
// case A of docs/calculation-model.md (tolerance 0.01 CHF). Expected values
// are copied from the doc; per-location costs are computed by hand.
describe("methodology worked example (case A)", () => {
  const example = buildWorkedExample();

  it("computes the energy needed", () => {
    expectWithinTolerance(example.energyKWh, 2550);
  });

  it("splits today's cost between public AC and DC", () => {
    expect(example.todaySteps.map((s) => s.location)).toEqual([
      "publicAC",
      "publicDC",
    ]);
    // 2550 × 0.7 × 0.50 / 0.89 and 2550 × 0.3 × 0.59 / 0.95
    expectWithinTolerance(example.todaySteps[0].cost, 1002.81);
    expectWithinTolerance(example.todaySteps[1].cost, 475.11);
  });

  it("matches the reference values of case A", () => {
    expectWithinTolerance(example.todayAnnualCost, 1477.91);
    expectWithinTolerance(example.todayCostPer100km, 9.85);
    expect(example.homeShare).toBe(1);
    expectWithinTolerance(example.homeAnnualCost, 773.6);
    expectWithinTolerance(example.homeCostPer100km, 5.16);
    expectWithinTolerance(example.savings, 704.32);
  });
});
