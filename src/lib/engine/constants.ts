import type { Assumptions } from "./types";

/**
 * Default values of the calculation model. Every value is editable by the
 * user; sources and rationale: docs/calculation-model.md ("Assumptions").
 * Prices are in CHF/kWh (1 Rp = 0.01 CHF), including VAT.
 */

/** `D`: TCS reference value (TCS charging-loss study, Dec 2025). */
export const DEFAULT_KM_PER_YEAR = 15_000;

/**
 * `C`: starting value consistent with ADAC tests 2026
 * (13.4 to 29.7 kWh/100 km depending on the model). No official Swiss
 * average in kWh exists (the SFOE publishes in petrol equivalent).
 */
export const DEFAULT_CONSUMPTION_KWH_PER_100KM = 17;

/** `F`: project decision; the user enters their own surcharge. */
export const DEFAULT_MONTHLY_SURCHARGE = 0;

/**
 * Swiss standard VAT rate: 8.1% since 1 January 2024 (Federal Tax
 * Administration). All prices used by the engine include VAT (ADR 0008).
 */
export const VAT_RATE = 0.081;

/**
 * 2027 national median for profile H4, excluding VAT, as published:
 * 26.5 Rp/kWh (Swiss Confederation / ElCom press release, 8 Sept 2026).
 */
export const FALLBACK_HOME_PRICE_EXCL_VAT = 0.265;

/**
 * Home price fallback when no municipality tariff is available, including
 * VAT: 26.5 Rp/kWh × 1.081 = 28.6465 Rp/kWh = 0.286465 CHF/kWh.
 */
export const FALLBACK_HOME_PRICE =
  FALLBACK_HOME_PRICE_EXCL_VAT * (1 + VAT_RATE);

/** Work price: project decision; the user can change it. */
export const DEFAULT_WORK_PRICE = 0;

/** Public AC price: TCS reference prices 2026 (range 0.40–0.55). */
export const DEFAULT_PUBLIC_AC_PRICE = 0.5;

/** Public DC price: TCS reference prices 2026 (up to 0.65). */
export const DEFAULT_PUBLIC_DC_PRICE = 0.59;

/**
 * `η_AC`: TCS, 26 vehicles measured (Dec 2025):
 * ~7% AC→DC conversion + ~4% battery losses.
 */
export const AC_EFFICIENCY = 0.89;

/**
 * `η_DC`: derived from the TCS breakdown (conversion paid by the operator,
 * meter before the car), consistent with ADAC in-vehicle DC losses of 1–10%.
 */
export const DC_EFFICIENCY = 0.95;

/**
 * S3 lower bound when the smart-charging price is unknown: −20%, the order of
 * magnitude announced for EKZ dynamic tariffs (savings of up to about one
 * fifth, SRF). An announced maximum, not a measured value.
 */
export const SMART_CHARGING_REDUCTION = 0.2;

/** Default assumptions, built from the constants above. */
export const DEFAULT_ASSUMPTIONS: Assumptions = {
  prices: {
    home: FALLBACK_HOME_PRICE,
    work: DEFAULT_WORK_PRICE,
    publicAC: DEFAULT_PUBLIC_AC_PRICE,
    publicDC: DEFAULT_PUBLIC_DC_PRICE,
  },
  efficiencies: { ac: AC_EFFICIENCY, dc: DC_EFFICIENCY },
  smartChargingReduction: SMART_CHARGING_REDUCTION,
};
