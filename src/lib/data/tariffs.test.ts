import { describe, expect, it } from "vitest";

import {
  findMunicipality,
  getHomePriceOptions,
  normalizeName,
  searchMunicipalities,
  tariffStatistics,
  withVat,
} from "./tariffs";
import { TARIFFS_FIXTURE as data } from "./test-fixture";

describe("normalizeName", () => {
  it("removes accents, case and extra spaces", () => {
    expect(normalizeName("  ZÜRICH ")).toBe("zurich");
    expect(normalizeName("Neuchâtel")).toBe("neuchatel");
    expect(normalizeName("Saint-Légier   La Chiésaz")).toBe(
      "saint-legier la chiesaz",
    );
  });

  it("unifies typographic apostrophes", () => {
    expect(normalizeName("C’za")).toBe(normalizeName("C'za"));
  });
});

describe("findMunicipality", () => {
  it("finds a municipality without accents or case", () => {
    expect(findMunicipality(data, "zurich")?.bfs).toBe(261);
    expect(findMunicipality(data, "NEUCHATEL")?.bfs).toBe(6458);
  });

  it("finds a municipality with its exact accented name", () => {
    expect(findMunicipality(data, "Zürich")?.bfs).toBe(261);
  });

  it("returns undefined for an unknown municipality", () => {
    expect(findMunicipality(data, "Atlantis")).toBeUndefined();
  });
});

describe("searchMunicipalities", () => {
  it("returns names starting with the query, exact match first", () => {
    expect(searchMunicipalities(data, "emmen").map((m) => m.name)).toEqual([
      "Emmen",
      "Emmenthal",
    ]);
  });

  it("matches a prefix without accents", () => {
    expect(searchMunicipalities(data, "zu").map((m) => m.name)).toEqual([
      "Zürich",
    ]);
  });

  it("respects the limit", () => {
    expect(searchMunicipalities(data, "emm", 1)).toHaveLength(1);
  });

  it("returns nothing for an empty or unknown query", () => {
    expect(searchMunicipalities(data, "   ")).toEqual([]);
    expect(searchMunicipalities(data, "xyz")).toEqual([]);
  });
});

describe("withVat", () => {
  it("adds 8.1% Swiss VAT", () => {
    // 0.25 × 1.081 = 0.27025 (computed by hand).
    expect(withVat(0.25)).toBeCloseTo(0.27025, 10);
    expect(withVat(0)).toBe(0);
  });
});

// Expected prices include VAT, computed by hand: price × 1.081.
describe("getHomePriceOptions", () => {
  it("returns the single operator of a municipality, VAT included", () => {
    expect(getHomePriceOptions(data, "Zurich")).toEqual({
      kind: "found",
      municipality: "Zürich",
      providers: [
        {
          operatorName: "Operator Alpha",
          priceCHFPerKWhInclVat: expect.closeTo(0.27025, 10),
        },
      ],
    });
  });

  it("returns every operator of a municipality, sorted by name", () => {
    expect(getHomePriceOptions(data, "neuchatel")).toEqual({
      kind: "found",
      municipality: "Neuchâtel",
      providers: [
        {
          operatorName: "Operator Alpha",
          priceCHFPerKWhInclVat: expect.closeTo(0.2162, 10),
        },
        {
          operatorName: "Operator Gamma",
          priceCHFPerKWhInclVat: expect.closeTo(0.3243, 10),
        },
      ],
    });
  });

  it("returns the fallback price including VAT for an unknown municipality", () => {
    // 26.5 Rp/kWh × 1.081 = 28.6465 Rp/kWh.
    expect(getHomePriceOptions(data, "Atlantis")).toEqual({
      kind: "fallback",
      priceCHFPerKWhInclVat: expect.closeTo(0.286465, 10),
    });
  });
});

describe("tariffStatistics", () => {
  it("gives min, median and max over every municipality × operator pair, incl. VAT", () => {
    // Pairs: 0.20, 0.24, 0.25, 0.26, 0.30 (Neuchâtel counts twice).
    const stats = tariffStatistics(data);
    expect(stats.min).toBeCloseTo(withVat(0.2), 10);
    expect(stats.median).toBeCloseTo(withVat(0.25), 10);
    expect(stats.max).toBeCloseTo(withVat(0.3), 10);
  });

  it("takes the mean of the two middle prices for an even count", () => {
    const even = {
      ...data,
      municipalities: data.municipalities.filter((m) => m.name !== "Emmen"),
    };
    // Pairs: 0.20, 0.25, 0.26, 0.30.
    expect(tariffStatistics(even).median).toBeCloseTo(withVat(0.255), 10);
  });

  it("refuses empty data", () => {
    expect(() => tariffStatistics({ ...data, municipalities: [] })).toThrow();
  });
});
