/**
 * Format of data/tariffs-<year>.json, written by
 * scripts/fetch-elcom-tariffs.ts. See docs/adr/0007-tariff-data-format.md.
 */

/** Metadata describing where the tariffs come from. */
export interface TariffsMeta {
  /** Human-readable source description. */
  source: string;
  /** SPARQL endpoint and graphs queried. */
  endpoint: string;
  tariffGraph: string;
  municipalityGraph: string;
  /** Date of retrieval, ISO 8601 (YYYY-MM-DD). */
  retrievedAt: string;
  /** Tariff year (ElCom period). */
  year: number;
  /** ElCom consumption profile, e.g. "H4". */
  category: string;
  /** ElCom product, e.g. "standard". */
  product: string;
  /** Unit of `priceCHFPerKWh`. */
  unit: "CHF/kWh";
  /** Prices are stored as published by ElCom: excluding VAT. */
  vat: "excluded";
  /** What the price includes and excludes. */
  priceDefinition: string;
  /** Licence / terms of use of the source data. */
  license: string;
}

/** Price of one grid operator in one municipality. */
export interface OperatorTariff {
  /** ElCom operator id, key of `TariffsFile.operators`. */
  operatorId: number;
  /** ElCom `total`, converted from Rp/kWh to CHF/kWh, excluding VAT. */
  priceCHFPerKWh: number;
}

/** One municipality and all grid operators supplying it. */
export interface MunicipalityTariffs {
  /** Official FSO municipality number (BFS-Nr.). */
  bfs: number;
  /** Official municipality name (FSO register). */
  name: string;
  /** Canton abbreviation, e.g. "LU". */
  canton: string;
  /** One entry per grid operator (a municipality can have several). */
  tariffs: OperatorTariff[];
}

/** Whole tariffs file. */
export interface TariffsFile {
  meta: TariffsMeta;
  /** Operator names by ElCom operator id (JSON keys are strings). */
  operators: Record<string, string>;
  /** Sorted by `bfs`. */
  municipalities: MunicipalityTariffs[];
}
