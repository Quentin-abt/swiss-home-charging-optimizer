import { SMART_CHARGING_REDUCTION } from "../engine/constants";
import type { Assumptions, UserInputs } from "../engine/types";

/**
 * Simulator inputs <-> URL query parameters. The results page reads
 * everything from the URL, so a result is a shareable link that survives a
 * reload (ADR 0009). The home price is stored as a snapshot, so the results
 * page does not need the tariffs file.
 */

/** Where the home price comes from (shown in the transparency line). */
export type HomePriceSource = "elcom" | "fallback" | "user";

/** Everything the results page needs. */
export interface SimulationParams {
  inputs: UserInputs;
  assumptions: Assumptions;
  homePrice: {
    source: HomePriceSource;
    /** Municipality and grid operator names, when known. */
    municipality?: string;
    operator?: string;
  };
}

/** Query parameter names (short, but readable in a shared link). */
const KEYS = {
  km: "km",
  consumption: "c",
  shareHome: "home",
  shareWork: "work",
  sharePublicAC: "ac",
  sharePublicDC: "dc",
  surcharge: "f",
  priceHome: "p_home",
  priceWork: "p_work",
  pricePublicAC: "p_ac",
  pricePublicDC: "p_dc",
  priceSmart: "p_smart",
  efficiencyAC: "eta_ac",
  efficiencyDC: "eta_dc",
  source: "src",
  municipality: "commune",
  operator: "op",
} as const;

const SOURCES: HomePriceSource[] = ["elcom", "fallback", "user"];

/**
 * Formats a number for the URL. Rounding to 6 decimals removes
 * floating-point noise (e.g. 35.00000000000001) without losing precision
 * that matters for CHF or percentages.
 */
function formatNumber(value: number): string {
  return String(Number(value.toFixed(6)));
}

/** Shares are written as percentages (e.g. ac=70), easier to read. */
function formatPercent(fraction: number): string {
  return formatNumber(fraction * 100);
}

/** Builds the query string of the results page. */
export function toSearchParams(params: SimulationParams): URLSearchParams {
  const { inputs, assumptions, homePrice } = params;
  const search = new URLSearchParams({
    [KEYS.km]: formatNumber(inputs.kmPerYear),
    [KEYS.consumption]: formatNumber(inputs.consumptionKWhPer100km),
    [KEYS.shareHome]: formatPercent(inputs.shares.home),
    [KEYS.shareWork]: formatPercent(inputs.shares.work),
    [KEYS.sharePublicAC]: formatPercent(inputs.shares.publicAC),
    [KEYS.sharePublicDC]: formatPercent(inputs.shares.publicDC),
    [KEYS.surcharge]: formatNumber(inputs.monthlySurcharge),
    [KEYS.priceHome]: formatNumber(assumptions.prices.home),
    [KEYS.priceWork]: formatNumber(assumptions.prices.work),
    [KEYS.pricePublicAC]: formatNumber(assumptions.prices.publicAC),
    [KEYS.pricePublicDC]: formatNumber(assumptions.prices.publicDC),
    [KEYS.efficiencyAC]: formatNumber(assumptions.efficiencies.ac),
    [KEYS.efficiencyDC]: formatNumber(assumptions.efficiencies.dc),
    [KEYS.source]: homePrice.source,
  });
  if (inputs.smartChargingPrice !== undefined) {
    search.set(KEYS.priceSmart, formatNumber(inputs.smartChargingPrice));
  }
  if (homePrice.municipality)
    search.set(KEYS.municipality, homePrice.municipality);
  if (homePrice.operator) search.set(KEYS.operator, homePrice.operator);
  return search;
}

/** Minimal read interface, satisfied by URLSearchParams and Next.js. */
export interface ReadableParams {
  get(name: string): string | null;
}

export type ParseResult =
  | { ok: true; params: SimulationParams }
  | { ok: false; missingOrInvalid: string[] };

/**
 * Reads the results page parameters. Only checks that required values are
 * present and are numbers; ranges (negative values, shares summing to 100%…)
 * are checked by the engine's validation, whose messages the page displays.
 */
export function fromSearchParams(search: ReadableParams): ParseResult {
  const invalid: string[] = [];

  const number = (key: string): number => {
    const raw = search.get(key);
    const value = raw === null || raw.trim() === "" ? Number.NaN : Number(raw);
    if (Number.isNaN(value)) invalid.push(key);
    return value;
  };
  const optionalNumber = (key: string): number | undefined =>
    search.get(key) === null ? undefined : number(key);
  const percent = (key: string): number => number(key) / 100;

  const source = search.get(KEYS.source) as HomePriceSource | null;
  if (source === null || !SOURCES.includes(source)) invalid.push(KEYS.source);

  const params: SimulationParams = {
    inputs: {
      kmPerYear: number(KEYS.km),
      consumptionKWhPer100km: number(KEYS.consumption),
      shares: {
        home: percent(KEYS.shareHome),
        work: percent(KEYS.shareWork),
        publicAC: percent(KEYS.sharePublicAC),
        publicDC: percent(KEYS.sharePublicDC),
      },
      monthlySurcharge: number(KEYS.surcharge),
      smartChargingPrice: optionalNumber(KEYS.priceSmart),
    },
    assumptions: {
      prices: {
        home: number(KEYS.priceHome),
        work: number(KEYS.priceWork),
        publicAC: number(KEYS.pricePublicAC),
        publicDC: number(KEYS.pricePublicDC),
      },
      efficiencies: {
        ac: number(KEYS.efficiencyAC),
        dc: number(KEYS.efficiencyDC),
      },
      // Not editable in the UI: always the documented value (ADR 0006).
      smartChargingReduction: SMART_CHARGING_REDUCTION,
    },
    homePrice: {
      source: source ?? "fallback",
      municipality: search.get(KEYS.municipality) ?? undefined,
      operator: search.get(KEYS.operator) ?? undefined,
    },
  };

  return invalid.length > 0
    ? { ok: false, missingOrInvalid: invalid }
    : { ok: true, params };
}
