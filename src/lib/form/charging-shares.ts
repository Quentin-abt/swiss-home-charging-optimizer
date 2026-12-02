import type { ChargingShares } from "../engine/types";

/**
 * Converts the simulator's simple answers into charging shares for the
 * engine. This is a modelling assumption, documented in
 * docs/calculation-model.md ("Charging shares from simple answers").
 */

/** "Do you charge at work?" */
export type WorkFrequency = "never" | "sometimes" | "often";

/** "In public, you rather charge…" */
export type PublicChargingType = "ac" | "dc" | "both";

/** Share of charging at work for each answer. */
export const WORK_SHARES: Record<WorkFrequency, number> = {
  never: 0,
  sometimes: 0.3,
  often: 0.6,
};

/**
 * Simple answers -> shares. Today the user has no home charger, so the home
 * share is 0; everything not charged at work is charged in public, split
 * according to the preferred public charging type.
 */
export function sharesFromAnswers(
  work: WorkFrequency,
  publicType: PublicChargingType,
): ChargingShares {
  const workShare = WORK_SHARES[work];
  const publicShare = 1 - workShare;
  const dcFraction = { ac: 0, dc: 1, both: 0.5 }[publicType];
  return {
    home: 0,
    work: workShare,
    publicAC: publicShare * (1 - dcFraction),
    publicDC: publicShare * dcFraction,
  };
}

/** Shares entered as percentages (0–100) in the "precise split" mode. */
export type SharePercentages = ChargingShares;

/** Percentages (0–100) -> fractions (0–1), as expected by the engine. */
export function sharesFromPercentages(
  percentages: SharePercentages,
): ChargingShares {
  return {
    home: percentages.home / 100,
    work: percentages.work / 100,
    publicAC: percentages.publicAC / 100,
    publicDC: percentages.publicDC / 100,
  };
}
