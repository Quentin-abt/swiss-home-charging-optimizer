/**
 * Fetches ElCom electricity tariffs per municipality and writes
 * data/tariffs-<YEAR>.json.
 *
 * Run with Node 24 (native TypeScript support, no dependency):
 *   pnpm data:tariffs
 *
 * Sources (both on the LINDAS SPARQL endpoint of the Swiss Confederation):
 * - ElCom electricity prices cube: price per municipality and grid operator.
 * - FSO register of municipalities: official names and cantons.
 *
 * The script fails with a clear message if the data looks wrong
 * (see `checkData`). See scripts/README.md for the yearly update.
 */
import { writeFileSync } from "node:fs";

import type {
  MunicipalityTariffs,
  TariffsFile,
} from "../src/lib/data/types.ts";

// ---------------------------------------------------------------------------
// Configuration: update these values each year (see scripts/README.md).
// ---------------------------------------------------------------------------

/** Tariff year (ElCom period). */
const YEAR = 2027;
/** ElCom consumption profile: 4,500 kWh/year, 5-room apartment. */
const CATEGORY = "H4";
/** ElCom standard product, available in every municipality. */
const PRODUCT = "standard";
/** Date on which municipalities must be valid (start of the tariff year). */
const REFERENCE_DATE = `${YEAR}-01-01`;

/**
 * Official national median for this year and profile, in Rp/kWh excluding
 * VAT: Swiss Confederation / ElCom press release of 8 Sept 2026,
 * https://www.admin.ch/de/newnsb/1miE201yRzoA
 */
const OFFICIAL_MEDIAN_RP = 26.5;
/** Maximum allowed gap between our median and the official one, Rp/kWh. */
const MAX_MEDIAN_GAP_RP = 0.5;
/** Fewer municipalities than this means the query or the data is broken. */
const MIN_MUNICIPALITIES = 2000;
/** Plausible price range, CHF/kWh excluding VAT. */
const MIN_PRICE_CHF = 0.1;
const MAX_PRICE_CHF = 0.8;

/**
 * Plausibility check printed in the summary (not blocking): a municipality
 * supplied by CKW, compared with CKW's announced ClassicStrom 2027 price.
 */
const CKW_CHECK = { bfs: 1024, name: "Emmen", announcedRp: 24.67 };

const ENDPOINT = "https://lindas.admin.ch/query";
const TARIFF_GRAPH = "https://lindas.admin.ch/elcom/electricityprice";
const MUNICIPALITY_GRAPH = "https://lindas.admin.ch/fso/register";
const OUTPUT_FILE = `data/tariffs-${YEAR}.json`;

// ---------------------------------------------------------------------------
// SPARQL
// ---------------------------------------------------------------------------

type Row = Record<string, string | undefined>;

/** Sends a SPARQL query and returns each result row as plain strings. */
async function sparql(query: string): Promise<Row[]> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/sparql-results+json",
    },
    body: new URLSearchParams({ query }),
  });
  if (!response.ok) {
    throw new Error(
      `SPARQL request failed: HTTP ${response.status} ${await response.text()}`,
    );
  }
  const json = (await response.json()) as {
    results: { bindings: Record<string, { value: string }>[] };
  };
  return json.results.bindings.map((binding) =>
    Object.fromEntries(
      Object.entries(binding).map(([key, { value }]) => [key, value]),
    ),
  );
}

/**
 * One row per (municipality, operator). `total` is "Total excl. VAT" in
 * Rp/kWh: all variable costs (energy, grid, metering, municipal fees,
 * federal grid surcharge), without fixed costs (see the cube metadata).
 */
const TARIFFS_QUERY = `
PREFIX cube: <https://cube.link/>
PREFIX elcom: <https://energy.ld.admin.ch/elcom/electricityprice/dimension/>
PREFIX schema: <http://schema.org/>
SELECT ?municipality ?operator ?operatorName ?total
FROM <${TARIFF_GRAPH}>
WHERE {
  <https://energy.ld.admin.ch/elcom/electricityprice/observation/> cube:observation ?obs .
  ?obs elcom:period "${YEAR}"^^<http://www.w3.org/2001/XMLSchema#gYear> ;
       elcom:category <https://energy.ld.admin.ch/elcom/electricityprice/category/${CATEGORY}> ;
       elcom:product <https://energy.ld.admin.ch/elcom/electricityprice/product/${PRODUCT}> ;
       elcom:municipality ?municipality ;
       elcom:operator ?operator .
  ?operator schema:name ?operatorName .
  OPTIONAL { ?obs elcom:total ?total }
}`;

/** Every version of every municipality, with its validity period. */
const MUNICIPALITIES_QUERY = `
PREFIX schema: <http://schema.org/>
PREFIX vl: <https://version.link/>
PREFIX geonames: <http://www.geonames.org/ontology#>
SELECT ?municipality ?bfs ?name ?canton ?validFrom ?validThrough
WHERE {
  GRAPH <${MUNICIPALITY_GRAPH}> {
    ?version a vl:Version ;
             vl:identity ?municipality ;
             vl:identityIdentifier ?bfs ;
             schema:name ?name ;
             schema:validFrom ?validFrom ;
             geonames:featureCode geonames:A.ADM3 .
    OPTIONAL { ?version schema:validThrough ?validThrough }
    ?municipality schema:containedInPlace ?cantonIri .
    ?cantonIri a <https://schema.ld.admin.ch/Canton> ;
               schema:alternateName ?canton .
  }
}`;

// ---------------------------------------------------------------------------
// Transformation
// ---------------------------------------------------------------------------

/** Last path segment of an IRI, as a number: ".../operator/42" -> 42. */
function idFromIri(iri: string): number {
  return Number(iri.slice(iri.lastIndexOf("/") + 1));
}

/** Rp/kWh -> CHF/kWh. Rounded to 5 decimals to remove floating-point noise
 * (ElCom publishes 3 decimals in Rp, i.e. 5 decimals in CHF: no loss). */
function rpToChf(rp: number): number {
  return Number((rp / 100).toFixed(5));
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function isValidOn(row: Row, date: string): boolean {
  return (
    row.validFrom !== undefined &&
    row.validFrom <= date &&
    (row.validThrough === undefined || row.validThrough >= date)
  );
}

function fail(message: string): never {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function buildFile(tariffRows: Row[], municipalityRows: Row[]): TariffsFile {
  // Official name and canton of each municipality valid on REFERENCE_DATE.
  const register = new Map<string, { name: string; canton: string }>();
  for (const row of municipalityRows) {
    if (isValidOn(row, REFERENCE_DATE)) {
      register.set(row.municipality!, { name: row.name!, canton: row.canton! });
    }
  }

  const operators: Record<string, string> = {};
  const byMunicipality = new Map<string, MunicipalityTariffs>();
  const withoutPrice: string[] = [];
  const unknownMunicipalities = new Set<string>();

  for (const row of tariffRows) {
    const operatorId = idFromIri(row.operator!);
    if (row.total === undefined) {
      withoutPrice.push(
        `municipality ${idFromIri(row.municipality!)} / ${row.operatorName}`,
      );
      continue;
    }
    const official = register.get(row.municipality!);
    if (!official) {
      unknownMunicipalities.add(row.municipality!);
      continue;
    }
    operators[String(operatorId)] = row.operatorName!;
    const bfs = idFromIri(row.municipality!);
    const entry = byMunicipality.get(row.municipality!) ?? {
      bfs,
      name: official.name,
      canton: official.canton,
      tariffs: [],
    };
    if (entry.tariffs.some((t) => t.operatorId === operatorId)) {
      fail(
        `Duplicate tariff for municipality ${bfs} and operator ${operatorId}.`,
      );
    }
    entry.tariffs.push({
      operatorId,
      priceCHFPerKWh: rpToChf(Number(row.total)),
    });
    byMunicipality.set(row.municipality!, entry);
  }

  if (unknownMunicipalities.size > 0) {
    fail(
      `${unknownMunicipalities.size} ElCom municipalities are not valid on ` +
        `${REFERENCE_DATE} in the FSO register (merger?): ` +
        [...unknownMunicipalities].join(", "),
    );
  }
  if (withoutPrice.length > 0) {
    console.warn(
      `! Skipped ${withoutPrice.length} observation(s) without a price:\n  ` +
        withoutPrice.join("\n  "),
    );
  }

  const municipalities = [...byMunicipality.values()]
    .map((m) => ({
      ...m,
      tariffs: m.tariffs.sort((a, b) => a.operatorId - b.operatorId),
    }))
    .sort((a, b) => a.bfs - b.bfs);

  const withTariff = new Set(byMunicipality.keys());
  const missing = [...register.entries()]
    .filter(([iri]) => !withTariff.has(iri))
    .map(([iri, m]) => `${m.name} (${idFromIri(iri)})`)
    .sort();
  console.log(
    `i ${missing.length} valid municipalities have no ${YEAR} tariff ` +
      `(lakes, state forests, missing data): ${missing.join(", ")}`,
  );

  return {
    meta: {
      source:
        "ElCom (Federal Electricity Commission) electricity prices; " +
        "municipality names from the FSO register of municipalities",
      endpoint: ENDPOINT,
      tariffGraph: TARIFF_GRAPH,
      municipalityGraph: MUNICIPALITY_GRAPH,
      retrievedAt: new Date().toISOString().slice(0, 10),
      year: YEAR,
      category: CATEGORY,
      product: PRODUCT,
      unit: "CHF/kWh",
      vat: "excluded",
      priceDefinition:
        "ElCom 'total' (Total excl. VAT) converted from Rp/kWh: energy, " +
        "grid usage, metering, municipal fees and federal grid surcharge. " +
        "Fixed costs and VAT are not included.",
      license:
        "ElCom data: terms of use 'Open use' (https://ld.admin.ch/vocabulary/TermsOfUse/Open-Use)",
    },
    operators,
    municipalities,
  };
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

function checkData(file: TariffsFile): void {
  const count = file.municipalities.length;
  if (count < MIN_MUNICIPALITIES) {
    fail(
      `Only ${count} municipalities found (expected at least ${MIN_MUNICIPALITIES}).`,
    );
  }

  const prices = file.municipalities.flatMap((m) =>
    m.tariffs.map((t) => ({ m, price: t.priceCHFPerKWh })),
  );
  const outOfRange = prices.filter(
    ({ price }) => price < MIN_PRICE_CHF || price > MAX_PRICE_CHF,
  );
  if (outOfRange.length > 0) {
    fail(
      `${outOfRange.length} price(s) outside ${MIN_PRICE_CHF}–${MAX_PRICE_CHF} CHF/kWh: ` +
        outOfRange.map(({ m, price }) => `${m.name} ${price}`).join(", "),
    );
  }

  // Unweighted median over all (municipality, operator) prices.
  const medianRp = median(prices.map(({ price }) => price * 100));
  const gap = medianRp - OFFICIAL_MEDIAN_RP;
  console.log(
    `i Median: ${medianRp.toFixed(3)} Rp/kWh (official ${OFFICIAL_MEDIAN_RP}, ` +
      `gap ${gap >= 0 ? "+" : ""}${gap.toFixed(3)}, max ±${MAX_MEDIAN_GAP_RP})`,
  );
  if (Math.abs(gap) > MAX_MEDIAN_GAP_RP) {
    fail(
      `Median ${medianRp.toFixed(3)} Rp/kWh is more than ${MAX_MEDIAN_GAP_RP} ` +
        `Rp/kWh away from the official ${OFFICIAL_MEDIAN_RP}. Investigate, do not force.`,
    );
  }
}

function printCkwCheck(file: TariffsFile): void {
  const municipality = file.municipalities.find((m) => m.bfs === CKW_CHECK.bfs);
  const lines = (municipality?.tariffs ?? []).map(
    (t) =>
      `${file.operators[String(t.operatorId)]}: ${(t.priceCHFPerKWh * 100).toFixed(3)} Rp/kWh`,
  );
  console.log(
    `i CKW check, ${CKW_CHECK.name} (${CKW_CHECK.bfs}): ${lines.join("; ") || "not found"} ` +
      `(CKW announced ${CKW_CHECK.announcedRp} Rp/kWh)`,
  );
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

/**
 * Compact JSON with one operator / municipality per line, so that the yearly
 * update produces a readable diff.
 */
function serialize(file: TariffsFile): string {
  const operators = Object.entries(file.operators)
    .map(([id, name]) => `    ${JSON.stringify(id)}: ${JSON.stringify(name)}`)
    .join(",\n");
  const municipalities = file.municipalities
    .map((m) => `    ${JSON.stringify(m)}`)
    .join(",\n");
  const meta = JSON.stringify(file.meta, null, 2).replace(/\n/g, "\n  ");
  return (
    `{\n  "meta": ${meta},\n` +
    `  "operators": {\n${operators}\n  },\n` +
    `  "municipalities": [\n${municipalities}\n  ]\n}\n`
  );
}

async function main(): Promise<void> {
  console.log(`Fetching ElCom ${YEAR} ${CATEGORY} ${PRODUCT} tariffs…`);
  const [tariffRows, municipalityRows] = await Promise.all([
    sparql(TARIFFS_QUERY),
    sparql(MUNICIPALITIES_QUERY),
  ]);
  console.log(
    `i ${tariffRows.length} tariff observations, ${municipalityRows.length} municipality versions`,
  );

  const file = buildFile(tariffRows, municipalityRows);
  checkData(file);
  printCkwCheck(file);

  writeFileSync(OUTPUT_FILE, serialize(file));
  console.log(
    `✔ Wrote ${OUTPUT_FILE}: ${file.municipalities.length} municipalities, ` +
      `${Object.keys(file.operators).length} operators`,
  );
}

await main();
