import { FALLBACK_HOME_PRICE } from "../engine/constants";
import type { MunicipalityTariffs, TariffsFile } from "./types";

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
 * Searches municipalities for an autocomplete: exact matches first, then
 * names starting with the query, each group sorted alphabetically.
 */
export function searchMunicipalities(
  data: TariffsFile,
  query: string,
  limit = 10,
): MunicipalityTariffs[] {
  const wanted = normalizeName(query);
  if (wanted === "") return [];

  const byName = (a: MunicipalityTariffs, b: MunicipalityTariffs) =>
    a.name.localeCompare(b.name, "fr");
  const exact: MunicipalityTariffs[] = [];
  const prefix: MunicipalityTariffs[] = [];
  for (const municipality of data.municipalities) {
    const name = normalizeName(municipality.name);
    if (name === wanted) exact.push(municipality);
    else if (name.startsWith(wanted)) prefix.push(municipality);
  }
  return [...exact.sort(byName), ...prefix.sort(byName)].slice(0, limit);
}

/** A grid operator and its home price. */
export interface HomePriceProvider {
  operatorName: string;
  priceCHFPerKWh: number;
}

/** Home price options for a municipality. */
export type HomePriceOptions =
  | { kind: "found"; municipality: string; providers: HomePriceProvider[] }
  | { kind: "fallback"; priceCHFPerKWh: number };

/**
 * Returns the grid operators of a municipality and their prices, sorted by
 * operator name. A municipality can have several operators: all are returned
 * and the user will pick theirs. When the municipality is unknown, returns
 * the national fallback price (FALLBACK_HOME_PRICE).
 */
export function getHomePriceOptions(
  data: TariffsFile,
  municipalityName: string,
): HomePriceOptions {
  const municipality = findMunicipality(data, municipalityName);
  if (!municipality) {
    return { kind: "fallback", priceCHFPerKWh: FALLBACK_HOME_PRICE };
  }

  const providers = municipality.tariffs
    .map((tariff) => ({
      operatorName: data.operators[String(tariff.operatorId)] ?? "",
      priceCHFPerKWh: tariff.priceCHFPerKWh,
    }))
    .sort((a, b) => a.operatorName.localeCompare(b.operatorName, "fr"));
  return { kind: "found", municipality: municipality.name, providers };
}
