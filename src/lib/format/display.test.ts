import { describe, expect, it } from "vitest";

import {
  formatFrancs,
  formatPricePerKWh,
  formatTwoDecimals,
  positiveAfterRounding,
  roundToTen,
  swissLocale,
} from "./display";

describe("swissLocale", () => {
  it("maps the UI language to its Swiss locale", () => {
    expect(swissLocale("fr")).toBe("fr-CH");
  });
});

describe("roundToTen", () => {
  it("rounds to the nearest ten", () => {
    expect(roundToTen(704.32)).toBe(700);
    expect(roundToTen(705)).toBe(710);
    expect(roundToTen(222.96)).toBe(220);
    expect(roundToTen(4.9)).toBe(0);
  });

  it("never returns -0", () => {
    expect(Object.is(roundToTen(-2), 0)).toBe(true);
  });
});

describe("formatFrancs (fr-CH)", () => {
  it("rounds to the franc with an apostrophe as thousands separator", () => {
    expect(formatFrancs(1477.91, "fr")).toBe("1'478");
    expect(formatFrancs(773.6, "fr")).toBe("774");
    expect(formatFrancs(15000, "fr")).toBe("15'000");
  });

  it("never shows -0", () => {
    expect(formatFrancs(-0.4, "fr")).toBe("0");
  });

  it("keeps two decimals with large values and the same separator", () => {
    expect(formatTwoDecimals(12345.678, "fr")).toBe("12'345,68");
  });
});

describe("formatTwoDecimals (fr-CH)", () => {
  it("keeps two decimals with a comma", () => {
    expect(formatTwoDecimals(9.8527, "fr")).toBe("9,85");
    expect(formatTwoDecimals(5.157, "fr")).toBe("5,16");
    expect(formatTwoDecimals(4, "fr")).toBe("4,00");
  });
});

describe("formatPricePerKWh (fr-CH)", () => {
  it("shows 2 to 4 decimals", () => {
    expect(formatPricePerKWh(0.286465, "fr")).toBe("0,2865");
    expect(formatPricePerKWh(0.5, "fr")).toBe("0,50");
  });
});

describe("positiveAfterRounding", () => {
  it("returns the rounded amount when it is a gain", () => {
    expect(positiveAfterRounding(704.32, roundToTen)).toBe(700);
    expect(positiveAfterRounding(58.69, Math.round)).toBe(59);
  });

  it("returns null when the rounded amount is zero or negative", () => {
    expect(positiveAfterRounding(4.9, roundToTen)).toBeNull();
    expect(positiveAfterRounding(-255.68, roundToTen)).toBeNull();
    expect(positiveAfterRounding(-0.4, Math.round)).toBeNull();
  });
});
