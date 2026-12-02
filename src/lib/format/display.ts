/**
 * Display formatting. The engine works in full precision; values are rounded
 * here, only for display (docs/calculation-model.md, "Rounding").
 *
 * Numbers use the Swiss conventions of the UI language: for French, the
 * fr-CH locale gives "1'478" (apostrophe as thousands separator) and "9,85"
 * (comma as decimal separator). Units (CHF, CHF/100 km…) live in the
 * translated messages, not here.
 */

/** UI language -> Swiss number locale ("fr" -> "fr-CH", later "de" -> "de-CH"). */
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
  return new Intl.NumberFormat(swissLocale(language), {
    maximumFractionDigits: 0,
  }).format(withoutNegativeZero(Math.round(value)));
}

/** Two decimals, e.g. 9.8527 -> "9,85" (used for CHF/100 km). */
export function formatTwoDecimals(value: number, language: string): string {
  return new Intl.NumberFormat(swissLocale(language), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(withoutNegativeZero(value));
}

/** A price per kWh with up to 4 decimals, e.g. 0.286465 -> "0,2865". */
export function formatPricePerKWh(value: number, language: string): string {
  return new Intl.NumberFormat(swissLocale(language), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value);
}
