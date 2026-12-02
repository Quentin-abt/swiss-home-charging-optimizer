/**
 * Types of the calculation engine.
 * Notation and formulas: docs/calculation-model.md.
 */

/** Where the car is charged (index `i` in the model). */
export type ChargingLocation = "home" | "work" | "publicAC" | "publicDC";

/** Share of charging per location (`s_i`), as fractions that sum to 1. */
export type ChargingShares = Record<ChargingLocation, number>;

/** Price per kWh at each location (`p_i`), in CHF/kWh. */
export type PricesPerKWh = Record<ChargingLocation, number>;

/** Charging efficiency (`η`) per charging type, between 0 (excluded) and 1. */
export interface ChargingEfficiencies {
  /** AC charging: home, work and public AC. */
  ac: number;
  /** DC fast charging: public DC. */
  dc: number;
}

/** The user's situation. */
export interface UserInputs {
  /** `D`, km per year. */
  kmPerYear: number;
  /** `C`, kWh/100 km as shown by the car (battery side, no charging losses). */
  consumptionKWhPer100km: number;
  /** `s_i` in the current situation (scenario S1). */
  shares: ChargingShares;
  /** `F`, monthly surcharge for an equipped parking space, CHF/month. */
  monthlySurcharge: number;
  /**
   * The user's off-peak or dynamic home price for S3, CHF/kWh.
   * When missing, S3 is returned as a range (see ADR 0006).
   */
  smartChargingPrice?: number;
}

/** Model assumptions, with defaults in `constants.ts`; all editable. */
export interface Assumptions {
  /** `p_i`, CHF/kWh. `home` is the standard home tariff. */
  prices: PricesPerKWh;
  /** `η_AC` and `η_DC`. */
  efficiencies: ChargingEfficiencies;
  /**
   * Reduction of the standard home price used as the S3 lower bound when the
   * smart-charging price is unknown, as a fraction (0.2 = −20%).
   */
  smartChargingReduction: number;
}

/** Result of one scenario, in full precision (no rounding). */
export interface ScenarioResult {
  /** `EnergyCost = Σ Cost_i`, CHF/year, without surcharge. */
  energyCost: number;
  /** `AnnualCost`, CHF/year, including `12 × F` when applicable. */
  annualCost: number;
  /** `CostPer100km`, CHF/100 km. */
  costPer100km: number;
  /** `Savings` compared with S1, CHF/year (positive = cheaper than S1). */
  savings: number;
}

/** A value known only as a range. */
export interface Range {
  min: number;
  max: number;
}

/** Each figure of a scenario as a range (`min` ≤ `max`). */
export type ScenarioRange = { [K in keyof ScenarioResult]: Range };

/** S3 result: exact with a known price, a range otherwise. */
export type SmartChargingResult =
  | { kind: "exact"; result: ScenarioResult }
  | { kind: "estimate"; range: ScenarioRange };

/** Full engine output, in full precision (rounding is done by the UI). */
export interface EngineResult {
  /** `E`, energy needed per year, battery side, kWh/year. */
  energyNeededKWh: number;
  /** S1: current situation. */
  currentSituation: ScenarioResult;
  /** S2: home charger, standard tariff. */
  homeChargerStandard: ScenarioResult;
  /** S3: home charger with smart charging. */
  homeChargerSmart: SmartChargingResult;
  /** `MaxWorthwhileSurcharge`, CHF/month (based on S2). */
  maxWorthwhileSurcharge: number;
}
