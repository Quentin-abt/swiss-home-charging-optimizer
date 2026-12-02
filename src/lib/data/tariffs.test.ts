import { describe, expect, it } from "vitest";

import { FALLBACK_HOME_PRICE } from "../engine/constants";
import {
  findMunicipality,
  getHomePriceOptions,
  normalizeName,
  searchMunicipalities,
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

describe("getHomePriceOptions", () => {
  it("returns the single operator of a municipality", () => {
    expect(getHomePriceOptions(data, "Zurich")).toEqual({
      kind: "found",
      municipality: "Zürich",
      providers: [{ operatorName: "Operator Alpha", priceCHFPerKWh: 0.25 }],
    });
  });

  it("returns every operator of a municipality, sorted by name", () => {
    expect(getHomePriceOptions(data, "neuchatel")).toEqual({
      kind: "found",
      municipality: "Neuchâtel",
      providers: [
        { operatorName: "Operator Alpha", priceCHFPerKWh: 0.2 },
        { operatorName: "Operator Gamma", priceCHFPerKWh: 0.3 },
      ],
    });
  });

  it("returns the fallback price for an unknown municipality", () => {
    expect(getHomePriceOptions(data, "Atlantis")).toEqual({
      kind: "fallback",
      priceCHFPerKWh: FALLBACK_HOME_PRICE,
    });
  });
});
