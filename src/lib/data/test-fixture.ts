import type { TariffsFile } from "./types";

/**
 * Small fictitious tariffs data for tests. Prices, operators and some
 * municipalities ("Emmenthal", bfs 9999) are made-up test values, not real
 * ElCom data.
 */
export const TARIFFS_FIXTURE: TariffsFile = {
  meta: {
    source: "Test fixture",
    endpoint: "https://example.test/query",
    tariffGraph: "https://example.test/tariffs",
    municipalityGraph: "https://example.test/municipalities",
    retrievedAt: "2026-12-02",
    year: 2027,
    category: "H4",
    product: "standard",
    unit: "CHF/kWh",
    vat: "excluded",
    priceDefinition: "Test values",
    license: "Test",
  },
  operators: {
    "1": "Operator Alpha",
    "2": "Operator Beta",
    "3": "Operator Gamma",
  },
  municipalities: [
    {
      bfs: 261,
      name: "Zürich",
      canton: "ZH",
      tariffs: [{ operatorId: 1, priceCHFPerKWh: 0.25 }],
    },
    {
      bfs: 6458,
      name: "Neuchâtel",
      canton: "NE",
      tariffs: [
        // Several operators in the same municipality, unsorted on purpose.
        { operatorId: 3, priceCHFPerKWh: 0.3 },
        { operatorId: 1, priceCHFPerKWh: 0.2 },
      ],
    },
    {
      bfs: 1024,
      name: "Emmen",
      canton: "LU",
      tariffs: [{ operatorId: 2, priceCHFPerKWh: 0.24 }],
    },
    {
      bfs: 9999,
      name: "Emmenthal",
      canton: "BE",
      tariffs: [{ operatorId: 2, priceCHFPerKWh: 0.26 }],
    },
  ],
};
