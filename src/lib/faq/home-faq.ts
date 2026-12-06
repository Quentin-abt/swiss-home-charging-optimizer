import { tariffStatistics } from "../data/tariffs";
import type { TariffsFile } from "../data/types";
import { formatDecimal, formatTwoDecimals } from "../format/display";

/**
 * Figures of the TCS test "E-Auto ohne eigene Wallbox: Machbar oder
 * unmöglich?" (TCS press release, 19 March 2026, listed in the methodology
 * sources): cost per 100 km of an electric car charged only in public
 * without a subscription (80% DC charging), and when charged mostly in
 * private.
 */
export const TCS_NO_WALLBOX = {
  publicOnlyCHFPer100km: 15.8,
  publicOnlyDcSharePercent: 80,
  mostlyPrivateCHFPer100km: 7.91,
} as const;

/** Questions of the home page FAQ, in display order (HomePage.faq.items). */
export const HOME_FAQ_KEYS = [
  "noCharger",
  "homeCharger",
  "homeCost",
  "rights",
] as const;

/** Values of the home page FAQ, formatted for the UI language. */
export interface HomeFaqValues {
  publicCost: string;
  dcShare: string;
  privateCost: string;
  year: string;
  min: string;
  median: string;
  max: string;
}

/**
 * Every figure quoted in the home page FAQ: the TCS test above and the
 * spread of home tariffs computed from the ElCom data (CHF/kWh incl. VAT,
 * two decimals). The FAQ texts only hold placeholders, never figures.
 */
export function homeFaqValues(
  data: TariffsFile,
  language: string,
): HomeFaqValues {
  const stats = tariffStatistics(data);
  return {
    publicCost: formatTwoDecimals(
      TCS_NO_WALLBOX.publicOnlyCHFPer100km,
      language,
    ),
    dcShare: formatDecimal(TCS_NO_WALLBOX.publicOnlyDcSharePercent, language),
    privateCost: formatTwoDecimals(
      TCS_NO_WALLBOX.mostlyPrivateCHFPer100km,
      language,
    ),
    year: String(data.meta.year),
    min: formatTwoDecimals(stats.min, language),
    median: formatTwoDecimals(stats.median, language),
    max: formatTwoDecimals(stats.max, language),
  };
}
