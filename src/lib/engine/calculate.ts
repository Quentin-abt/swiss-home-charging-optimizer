import type {
  Assumptions,
  ChargingEfficiencies,
  ChargingLocation,
  ChargingShares,
  EngineResult,
  PricesPerKWh,
  ScenarioResult,
  SmartChargingResult,
  UserInputs,
} from "./types";
import { EngineValidationError, validateInputs } from "./validation";

/**
 * Calculation engine: implements docs/calculation-model.md exactly.
 * Everything is computed in full precision; rounding is done by the UI.
 * Formula numbers (1)–(6) refer to that document.
 */

const LOCATIONS: ChargingLocation[] = ["home", "work", "publicAC", "publicDC"];

/** `η_i`: DC efficiency for public DC, AC efficiency everywhere else. */
function efficiencyAt(
  location: ChargingLocation,
  efficiencies: ChargingEfficiencies,
): number {
  return location === "publicDC" ? efficiencies.dc : efficiencies.ac;
}

/** (1) `E = D / 100 × C`, kWh/year. */
export function energyNeeded(
  kmPerYear: number,
  consumptionKWhPer100km: number,
): number {
  return (kmPerYear / 100) * consumptionKWhPer100km;
}

/** (2) `Cost_i = E × s_i × p_i / η_i` for each location, CHF/year. */
export function costByLocation(
  energyKWh: number,
  shares: ChargingShares,
  prices: PricesPerKWh,
  efficiencies: ChargingEfficiencies,
): Record<ChargingLocation, number> {
  const cost = (location: ChargingLocation) =>
    (energyKWh * shares[location] * prices[location]) /
    efficiencyAt(location, efficiencies);
  return {
    home: cost("home"),
    work: cost("work"),
    publicAC: cost("publicAC"),
    publicDC: cost("publicDC"),
  };
}

/** `EnergyCost = Σ Cost_i`, CHF/year: formula (2) summed over locations. */
export function energyCost(
  energyKWh: number,
  shares: ChargingShares,
  prices: PricesPerKWh,
  efficiencies: ChargingEfficiencies,
): number {
  const costs = costByLocation(energyKWh, shares, prices, efficiencies);
  return LOCATIONS.reduce((total, location) => total + costs[location], 0);
}

/**
 * S2 and S3 shares: the work share is unchanged and all public charging
 * (AC and DC) moves to home.
 */
export function sharesWithHomeCharger(shares: ChargingShares): ChargingShares {
  return {
    home: shares.home + shares.publicAC + shares.publicDC,
    work: shares.work,
    publicAC: 0,
    publicDC: 0,
  };
}

/** Builds a scenario result from its energy cost, using formulas (3)–(5). */
function scenarioResult(
  energyCostCHF: number,
  monthlySurcharge: number,
  kmPerYear: number,
  currentAnnualCost: number,
): ScenarioResult {
  const annualCost = energyCostCHF + 12 * monthlySurcharge; // (3)
  return {
    energyCost: energyCostCHF,
    annualCost,
    costPer100km: annualCost / (kmPerYear / 100), // (4)
    savings: currentAnnualCost - annualCost, // (5)
  };
}

/**
 * Computes the three scenarios. Throws `EngineValidationError` (with every
 * issue) when inputs or assumptions are invalid.
 */
export function calculate(
  inputs: UserInputs,
  assumptions: Assumptions,
): EngineResult {
  const issues = validateInputs(inputs, assumptions);
  if (issues.length > 0) {
    throw new EngineValidationError(issues);
  }

  const { kmPerYear, monthlySurcharge, smartChargingPrice } = inputs;
  const { prices, efficiencies, smartChargingReduction } = assumptions;
  const energy = energyNeeded(kmPerYear, inputs.consumptionKWhPer100km);

  // S1: the user's shares, no surcharge.
  const s1EnergyCost = energyCost(energy, inputs.shares, prices, efficiencies);
  const currentSituation = scenarioResult(
    s1EnergyCost,
    0,
    kmPerYear,
    s1EnergyCost,
  );

  // S2: home charger at the standard home price, with surcharge F.
  const homeShares = sharesWithHomeCharger(inputs.shares);
  const homeChargerStandard = scenarioResult(
    energyCost(energy, homeShares, prices, efficiencies),
    monthlySurcharge,
    kmPerYear,
    currentSituation.annualCost,
  );

  // S3: like S2, at a given home price.
  const smartScenario = (homePrice: number): ScenarioResult =>
    scenarioResult(
      energyCost(
        energy,
        homeShares,
        { ...prices, home: homePrice },
        efficiencies,
      ),
      monthlySurcharge,
      kmPerYear,
      currentSituation.annualCost,
    );

  let homeChargerSmart: SmartChargingResult;
  if (smartChargingPrice !== undefined) {
    homeChargerSmart = {
      kind: "exact",
      result: smartScenario(smartChargingPrice),
    };
  } else {
    // Unknown price: range between the standard home price and −20%
    // (ADR 0006). The lowest cost gives the highest savings.
    const cheapest = smartScenario(prices.home * (1 - smartChargingReduction));
    const standard = smartScenario(prices.home);
    homeChargerSmart = {
      kind: "estimate",
      range: {
        energyCost: { min: cheapest.energyCost, max: standard.energyCost },
        annualCost: { min: cheapest.annualCost, max: standard.annualCost },
        costPer100km: {
          min: cheapest.costPer100km,
          max: standard.costPer100km,
        },
        savings: { min: standard.savings, max: cheapest.savings },
      },
    };
  }

  return {
    energyNeededKWh: energy,
    currentSituation,
    homeChargerStandard,
    homeChargerSmart,
    // (6) uses the S2 energy cost, without surcharge.
    maxWorthwhileSurcharge:
      (currentSituation.annualCost - homeChargerStandard.energyCost) / 12,
  };
}
