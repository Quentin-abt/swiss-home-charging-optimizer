import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import realTariffs from "../../../data/tariffs-2027.json";
import { routing } from "../../i18n/routing";
import { tariffStatistics } from "../data/tariffs";
import { TARIFFS_FIXTURE } from "../data/test-fixture";
import type { TariffsFile } from "../data/types";
import { formatTwoDecimals } from "../format/display";
import { HOME_FAQ_KEYS, homeFaqValues, TCS_NO_WALLBOX } from "./home-faq";

describe("homeFaqValues", () => {
  it("formats the TCS figures and the tariff spread for each language", () => {
    // Fixture pairs: 0.20 to 0.30 CHF/kWh excl. VAT, median 0.25.
    expect(homeFaqValues(TARIFFS_FIXTURE, "fr")).toEqual({
      publicCost: "15,80",
      dcShare: "80",
      privateCost: "7,91",
      year: "2027",
      min: "0,22",
      median: "0,27",
      max: "0,32",
    });
    expect(homeFaqValues(TARIFFS_FIXTURE, "de")).toMatchObject({
      publicCost: "15.80",
      min: "0.22",
    });
  });

  it("quotes the spread computed from the real ElCom data", () => {
    const data = realTariffs as TariffsFile;
    const stats = tariffStatistics(data);
    const values = homeFaqValues(data, "en");
    expect(values.min).toBe(formatTwoDecimals(stats.min, "en"));
    expect(values.median).toBe(formatTwoDecimals(stats.median, "en"));
    expect(values.max).toBe(formatTwoDecimals(stats.max, "en"));
    expect(values.year).toBe(String(data.meta.year));
  });

  it("keeps the TCS figures of the 19 March 2026 press release", () => {
    expect(TCS_NO_WALLBOX).toEqual({
      publicOnlyCHFPer100km: 15.8,
      publicOnlyDcSharePercent: 80,
      mostlyPrivateCHFPer100km: 7.91,
    });
  });
});

/** Answers whose figures must all come from homeFaqValues. */
const ANSWERS_WITH_FIGURES = ["noCharger", "homeCost"] as const;

describe.each(routing.locales)("home FAQ texts in %s", (locale) => {
  const file = join(import.meta.dirname, "../../../messages", `${locale}.json`);
  const faq = JSON.parse(readFileSync(file, "utf8")).HomePage.faq;

  it("has a question and an answer for every key", () => {
    expect(Object.keys(faq.items)).toEqual([...HOME_FAQ_KEYS]);
  });

  it.each(ANSWERS_WITH_FIGURES)(
    "%s holds placeholders, never hand-written figures",
    (key) => {
      const answer: string = faq.items[key].answer;
      // Not figures: the date of the cited source, units and the name of
      // the ElCom household type.
      const rest = answer
        .replace(/\{\w+\}/g, "")
        .replace(/19\.? (mars|März|March) 2026/, "")
        .replace(/100 km/g, "")
        .replace(/\bH4\b/g, "");
      expect(rest).not.toMatch(/\d/);
    },
  );

  it("quotes the figures through their placeholders", () => {
    expect(faq.items.noCharger.answer).toMatch(
      /\{publicCost\}.*\{privateCost\}/,
    );
    for (const name of ["{year}", "{min}", "{max}", "{median}"]) {
      expect(faq.items.homeCost.answer).toContain(name);
    }
  });
});
