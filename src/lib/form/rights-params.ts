import type { ReadableParams } from "./url-params";

/**
 * Figures passed from the results page to the "My rights" page, to prefill
 * the letter. The maximum worthwhile surcharge is deliberately not passed:
 * it is the user's negotiation limit and must not end up in the letter.
 */
export interface RightsParams {
  municipality?: string;
  /** Estimated annual savings in CHF, already rounded for display. */
  annualSavings?: number;
}

const KEYS = { municipality: "commune", annualSavings: "savings" } as const;

/** Query parameters for the "My rights" link; omits missing values. */
export function toRightsQuery(params: RightsParams): Record<string, string> {
  const query: Record<string, string> = {};
  if (params.municipality) query[KEYS.municipality] = params.municipality;
  if (params.annualSavings !== undefined && params.annualSavings > 0) {
    query[KEYS.annualSavings] = String(params.annualSavings);
  }
  return query;
}

/** Reads the "My rights" parameters; ignores invalid or non-positive savings. */
export function fromRightsParams(search: ReadableParams): RightsParams {
  const municipality = search.get(KEYS.municipality)?.trim() || undefined;
  const raw = search.get(KEYS.annualSavings);
  const savings = raw === null || raw.trim() === "" ? Number.NaN : Number(raw);
  return {
    municipality,
    annualSavings:
      Number.isFinite(savings) && savings > 0 ? savings : undefined,
  };
}
