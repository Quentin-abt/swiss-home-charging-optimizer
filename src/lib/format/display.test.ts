import { describe, expect, it } from "vitest";

import {
  formatDecimal,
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
    expect(swissLocale("de")).toBe("de-CH");
    expect(swissLocale("en")).toBe("en-CH");
  });
});

describe("German and English (de-CH, en-CH)", () => {
  it("use the same apostrophe as thousands separator", () => {
    expect(formatFrancs(1477.91, "de")).toBe("1'478");
    expect(formatFrancs(1477.91, "en")).toBe("1'478");
  });

  it("use a decimal point", () => {
    expect(formatTwoDecimals(9.8527, "de")).toBe("9.85");
    expect(formatTwoDecimals(9.8527, "en")).toBe("9.85");
    expect(formatPricePerKWh(0.286465, "de")).toBe("0.2865");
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

describe("formatDecimal (fr-CH)", () => {
  it("drops trailing zeros and keeps up to the given decimals", () => {
    expect(formatDecimal(8.1, "fr")).toBe("8,1");
    expect(formatDecimal(0.89, "fr")).toBe("0,89");
    expect(formatDecimal(15000, "fr")).toBe("15'000");
    expect(formatDecimal(0.286465, "fr", 4)).toBe("0,2865");
    expect(formatDecimal(70.00000000000001, "fr")).toBe("70");
  });
});
