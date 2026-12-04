/**
 * Display formatting. The engine works in full precision; values are rounded
 * here, only for display (docs/calculation-model.md, "Rounding").
 *
 * Numbers use the Swiss conventions of the UI language: "1'478" (apostrophe
 * as thousands separator) everywhere, with "9,85" in French (fr-CH) and
 * "9.85" in German and English (de-CH, en-CH). Units (CHF, CHF/100 km…) live in the
 * translated messages, not here.
 *
 * The thousands separator is fixed: locale data differs between JavaScript
 * engines (current CLDR fr-CH uses an apostrophe, older data in some browsers
 * a narrow space), and the same number must look the same everywhere.
 */

/** Thousands separator of fr-CH in current locale data (CLDR 48). */
export const SWISS_GROUP_SEPARATOR = "'";

/** Formats with Intl, then forces the Swiss thousands separator. */
function format(
  value: number,
  language: string,
  options: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(swissLocale(language), options)
    .formatToParts(value)
    .map((part) => (part.type === "group" ? SWISS_GROUP_SEPARATOR : part.value))
    .join("");
}

/** UI language -> Swiss number and date locale ("de" -> "de-CH"). */
export function swissLocale(language: string): string {
  return `${language}-CH`;
}

/** Turns -0 into 0, so that rounding a tiny negative value never shows "-0". */
function withoutNegativeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

/** Rounds to the nearest 10 (used in the main sentence: "about 700 CHF"). */
export function roundToTen(value: number): number {
  return withoutNegativeZero(Math.round(value / 10) * 10);
}

/** Whole francs, e.g. 1477.91 -> "1'478". */
export function formatFrancs(value: number, language: string): string {
  return format(withoutNegativeZero(Math.round(value)), language, {
    maximumFractionDigits: 0,
  });
}

/** Two decimals, e.g. 9.8527 -> "9,85" (used for CHF/100 km). */
export function formatTwoDecimals(value: number, language: string): string {
  return format(withoutNegativeZero(value), language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** A price per kWh with up to 4 decimals, e.g. 0.286465 -> "0,2865". */
export function formatPricePerKWh(value: number, language: string): string {
  return format(value, language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

/**
 * Returns the rounded amount only if it is a real gain (> 0 once rounded),
 * otherwise null. The UI then shows a "no savings" message instead of a zero
 * or negative amount.
 */
export function positiveAfterRounding(
  value: number,
  round: (value: number) => number,
): number | null {
  const rounded = round(value);
  return rounded > 0 ? rounded : null;
}

/**
 * A number with at most `maxDecimals` decimals (no trailing zeros), e.g.
 * 8.1 -> "8,1", 0.89 -> "0,89", 15000 -> "15'000".
 */
export function formatDecimal(
  value: number,
  language: string,
  maxDecimals = 2,
): string {
  return format(withoutNegativeZero(value), language, {
    maximumFractionDigits: maxDecimals,
  });
}
