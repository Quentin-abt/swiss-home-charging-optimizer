import {
  calculate,
  costByLocation,
  sharesWithHomeCharger,
} from "../engine/calculate";
import { CASE_A, REFERENCE_ASSUMPTIONS } from "../engine/reference-cases";
import type {
  Assumptions,
  ChargingLocation,
  UserInputs,
} from "../engine/types";

/**
 * Step-by-step example shown on the methodology page: reference case A of
 * docs/calculation-model.md, with every figure computed by the engine.
 */

/** One line of the S1 cost: formula (2) at one location. */
export interface LocationStep {
  location: ChargingLocation;
  share: number;
  pricePerKWh: number;
  efficiency: number;
  cost: number;
}

export interface WorkedExample {
  inputs: UserInputs;
  assumptions: Assumptions;
  /** (1) Energy needed per year, kWh. */
  energyKWh: number;
  /** Today (S1): cost at each location where the user charges. */
  todaySteps: LocationStep[];
  todayAnnualCost: number;
  todayCostPer100km: number;
  /** Home charger (S2): share charged at home after the change. */
  homeShare: number;
  homeAnnualCost: number;
  homeCostPer100km: number;
  /** (5) Savings of S2 compared with S1. */
  savings: number;
}

export function buildWorkedExample(
  inputs: UserInputs = CASE_A,
  assumptions: Assumptions = REFERENCE_ASSUMPTIONS,
): WorkedExample {
  const result = calculate(inputs, assumptions);
  const { prices, efficiencies } = assumptions;
  const costs = costByLocation(
    result.energyNeededKWh,
    inputs.shares,
    prices,
    efficiencies,
  );

  const todaySteps = (Object.keys(costs) as ChargingLocation[])
    .filter((location) => inputs.shares[location] > 0)
    .map((location) => ({
      location,
      share: inputs.shares[location],
      pricePerKWh: prices[location],
      efficiency: location === "publicDC" ? efficiencies.dc : efficiencies.ac,
      cost: costs[location],
    }));

  return {
    inputs,
    assumptions,
    energyKWh: result.energyNeededKWh,
    todaySteps,
    todayAnnualCost: result.currentSituation.annualCost,
    todayCostPer100km: result.currentSituation.costPer100km,
    homeShare: sharesWithHomeCharger(inputs.shares).home,
    homeAnnualCost: result.homeChargerStandard.annualCost,
    homeCostPer100km: result.homeChargerStandard.costPer100km,
    savings: result.homeChargerStandard.savings,
  };
}
