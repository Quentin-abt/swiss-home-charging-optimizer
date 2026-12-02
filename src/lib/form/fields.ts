import type { ValidationCode } from "../engine/validation";

/**
 * Helpers shared by the simulator form and the results page: parsing what
 * the user types, and linking engine validation issues to form fields.
 */

/** Engine codes, plus form-only checks. */
export type FormIssueCode = ValidationCode | "OPERATOR_REQUIRED";

export interface FormIssue {
  /** Engine field path (e.g. "kmPerYear", "shares.home") or "operator". */
  field: string;
  code: FormIssueCode;
}

/**
 * Parses a number typed in the form. Accepts a comma or a dot as decimal
 * separator and Swiss thousands separators ("15'000", "15 000").
 * Returns NaN when the text is empty or not a number, which the engine
 * reports as NOT_A_FINITE_NUMBER.
 */
export function parseDecimal(raw: string): number {
  const cleaned = raw
    .trim()
    .replace(/['’\s  ]/g, "")
    .replace(",", ".");
  if (cleaned === "") return Number.NaN;
  return Number(cleaned);
}

/** Parses an optional field: empty means "not given". */
export function parseOptionalDecimal(raw: string): number | undefined {
  return raw.trim() === "" ? undefined : parseDecimal(raw);
}

/** HTML id of the input showing each engine field. */
export const FIELD_INPUT_IDS: Record<string, string> = {
  kmPerYear: "km",
  consumptionKWhPer100km: "consumption",
  monthlySurcharge: "surcharge",
  smartChargingPrice: "price-smart",
  operator: "operator",
  shares: "share-home",
  "shares.home": "share-home",
  "shares.work": "share-work",
  "shares.publicAC": "share-ac",
  "shares.publicDC": "share-dc",
  "prices.home": "price-home",
  "prices.work": "price-work",
  "prices.publicAC": "price-ac",
  "prices.publicDC": "price-dc",
  "efficiencies.ac": "efficiency-ac",
  "efficiencies.dc": "efficiency-dc",
};

/** Fields shown in the collapsed "assumptions" section. */
export const ASSUMPTION_FIELDS = new Set([
  "smartChargingPrice",
  "prices.home",
  "prices.work",
  "prices.publicAC",
  "prices.publicDC",
  "efficiencies.ac",
  "efficiencies.dc",
]);

/**
 * Message key of a field label in the "Fields" namespace of messages/*.json.
 * "shares" (the sum of all shares) is labelled by "shares.total".
 */
export function fieldLabelKey(field: string): string {
  return field === "shares" ? "shares.total" : field;
}
