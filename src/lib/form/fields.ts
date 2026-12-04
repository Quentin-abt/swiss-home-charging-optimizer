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

/** Spaces and apostrophes: thousands separators in every language. */
const GROUP_SEPARATORS = /['’\s\u00a0\u202f]/g;

/** Text -> number, or NaN when empty or not a number. */
function toNumber(cleaned: string): number {
  return cleaned === "" ? Number.NaN : Number(cleaned);
}

/**
 * Parses a whole-number field (km per year, monthly surcharge). The comma
 * is a thousands separator here, like the apostrophe and spaces: "15,000",
 * "15'000" and "15 000" all give 15000, whatever the UI language. A dot
 * stays a decimal point. Returns NaN when the text is empty or not a number,
 * which the engine reports as NOT_A_FINITE_NUMBER.
 */
export function parseWholeNumber(raw: string): number {
  return toNumber(raw.trim().replace(GROUP_SEPARATORS, "").replace(/,/g, ""));
}

/**
 * Parses a decimal field (consumption, prices, efficiencies, shares). A
 * comma or a dot is the decimal separator ("17,5" and "17.5" give 17.5),
 * whatever the UI language, so a French speaker on the English pages gets
 * the same result. Spaces and apostrophes are thousands separators.
 */
export function parseDecimal(raw: string): number {
  return toNumber(raw.trim().replace(GROUP_SEPARATORS, "").replace(",", "."));
}

/** Parses an optional whole-number field: empty means "not given". */
export function parseOptionalWholeNumber(raw: string): number | undefined {
  return raw.trim() === "" ? undefined : parseWholeNumber(raw);
}

/** Parses an optional decimal field: empty means "not given". */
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
