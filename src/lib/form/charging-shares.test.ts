import { describe, expect, it } from "vitest";

import { sharesFromAnswers, sharesFromPercentages } from "./charging-shares";

// Expected shares are written by hand from the documented mapping
// (docs/calculation-model.md, "Charging shares from simple answers").

/** Compares shares with a tolerance (e.g. 1 - 0.3 is not exactly 0.7). */
function expectShares(
  actual: ReturnType<typeof sharesFromAnswers>,
  expected: ReturnType<typeof sharesFromAnswers>,
) {
  for (const key of ["home", "work", "publicAC", "publicDC"] as const) {
    expect(actual[key]).toBeCloseTo(expected[key], 12);
  }
}

describe("sharesFromAnswers", () => {
  it("never at work, slow public charging: everything in public AC", () => {
    expectShares(sharesFromAnswers("never", "ac"), {
      home: 0,
      work: 0,
      publicAC: 1,
      publicDC: 0,
    });
  });

  it("sometimes at work, fast public charging: 30% work, 70% public DC", () => {
    expectShares(sharesFromAnswers("sometimes", "dc"), {
      home: 0,
      work: 0.3,
      publicAC: 0,
      publicDC: 0.7,
    });
  });

  it("often at work, both public types: 60% work, 20% AC, 20% DC", () => {
    expectShares(sharesFromAnswers("often", "both"), {
      home: 0,
      work: 0.6,
      publicAC: 0.2,
      publicDC: 0.2,
    });
  });

  it("always sums to 1", () => {
    for (const work of ["never", "sometimes", "often"] as const) {
      for (const pub of ["ac", "dc", "both"] as const) {
        const s = sharesFromAnswers(work, pub);
        expect(s.home + s.work + s.publicAC + s.publicDC).toBeCloseTo(1, 12);
      }
    }
  });
});

describe("sharesFromPercentages", () => {
  it("converts percentages to fractions", () => {
    expect(
      sharesFromPercentages({ home: 10, work: 50, publicAC: 25, publicDC: 15 }),
    ).toEqual({ home: 0.1, work: 0.5, publicAC: 0.25, publicDC: 0.15 });
  });
});
