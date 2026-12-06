import { FALLBACK_HOME_PRICE, VAT_RATE } from "../engine/constants";
import type { MunicipalityTariffs, TariffsFile } from "./types";

/**
 * Year of the tariffs used by the app (data/tariffs-<year>.json), shown in
 * the results. Update it with the yearly data refresh (scripts/README.md).
 */
export const TARIFFS_YEAR = 2027;

/**
 * Pure lookup functions over the tariffs data (data/tariffs-<year>.json).
 * They take the data as a parameter, so they can be tested with a small
 * fixture instead of the real file.
 */

/**
 * Normalises a municipality name for comparison: removes accents, ignores
 * case, unifies apostrophes and collapses spaces.
 * "  Zürich " -> "zurich", "Neuchâtel" -> "neuchatel".
 */
export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // combining accents left by NFD
    .replace(/[’‘`]/g, "'")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Finds a municipality by exact name (accent- and case-insensitive). */
export function findMunicipality(
  data: TariffsFile,
  name: string,
): MunicipalityTariffs | undefined {
  const wanted = normalizeName(name);
  return data.municipalities.find((m) => normalizeName(m.name) === wanted);
}

/**
 * Searches municipalities for an autocomplete: names starting with the query
 * (accent- and case-insensitive), sorted alphabetically. An exact match is
 * always first, because a name sorts before any longer name it starts.
 */
export function searchMunicipalities(
  data: TariffsFile,
  query: string,
  limit = 10,
): MunicipalityTariffs[] {
  const wanted = normalizeName(query);
  if (wanted === "") return [];

  return data.municipalities
    .filter((m) => normalizeName(m.name).startsWith(wanted))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
    .slice(0, limit);
}

/**
 * Converts a price excluding VAT (as published by ElCom and stored in
 * data/tariffs-<year>.json) into a price including VAT, as used by the
 * engine (ADR 0008).
 */
export function withVat(priceExclVat: number): number {
  return priceExclVat * (1 + VAT_RATE);
}

/** A grid operator and its home price. */
export interface HomePriceProvider {
  operatorName: string;
  /** CHF/kWh, including VAT. */
  priceCHFPerKWhInclVat: number;
}

/** Home price options for a municipality. */
export type HomePriceOptions =
  | { kind: "found"; municipality: string; providers: HomePriceProvider[] }
  | { kind: "fallback"; priceCHFPerKWhInclVat: number };

/**
 * Returns the grid operators of a municipality and their prices including
 * VAT, sorted by operator name. A municipality can have several operators: all are returned
 * and the user will pick theirs. When the municipality is unknown, returns
 * the national fallback price (FALLBACK_HOME_PRICE).
 */
export function getHomePriceOptions(
  data: TariffsFile,
  municipalityName: string,
): HomePriceOptions {
  const municipality = findMunicipality(data, municipalityName);
  if (!municipality) {
    return { kind: "fallback", priceCHFPerKWhInclVat: FALLBACK_HOME_PRICE };
  }

  const providers = municipality.tariffs
    .map((tariff) => ({
      operatorName: data.operators[String(tariff.operatorId)] ?? "",
      priceCHFPerKWhInclVat: withVat(tariff.priceCHFPerKWh),
    }))
    .sort((a, b) => a.operatorName.localeCompare(b.operatorName, "fr"));
  return { kind: "found", municipality: municipality.name, providers };
}

/** Spread of home prices, CHF/kWh including VAT. */
export interface TariffStatistics {
  min: number;
  median: number;
  max: number;
}

/**
 * Lowest, median and highest home price including VAT, over every
 * municipality × grid operator pair of the data (not weighted by
 * population): the "median of the municipalities" quoted on the home page.
 * With an even number of pairs, the median is the mean of the two middle
 * prices.
 */
export function tariffStatistics(data: TariffsFile): TariffStatistics {
  const prices = data.municipalities
    .flatMap((m) => m.tariffs.map((tariff) => withVat(tariff.priceCHFPerKWh)))
    .sort((a, b) => a - b);
  if (prices.length === 0) {
    throw new Error("No tariffs in the data.");
  }
  const middle = Math.floor(prices.length / 2);
  const median =
    prices.length % 2 === 1
      ? prices[middle]
      : (prices[middle - 1] + prices[middle]) / 2;
  return { min: prices[0], median, max: prices[prices.length - 1] };
}
