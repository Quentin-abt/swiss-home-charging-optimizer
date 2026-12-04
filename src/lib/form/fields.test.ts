import { describe, expect, it } from "vitest";

import {
  fieldLabelKey,
  parseDecimal,
  parseOptionalDecimal,
  parseOptionalWholeNumber,
  parseWholeNumber,
} from "./fields";

describe("parseWholeNumber", () => {
  it("reads comma, apostrophe and spaces as thousands separators", () => {
    expect(parseWholeNumber("15,000")).toBe(15000);
    expect(parseWholeNumber("15'000")).toBe(15000);
    expect(parseWholeNumber("15’000")).toBe(15000);
    expect(parseWholeNumber("15 000")).toBe(15000);
    expect(parseWholeNumber("15\u00a0000")).toBe(15000);
    expect(parseWholeNumber("15\u202f000")).toBe(15000);
    expect(parseWholeNumber("1,234,567")).toBe(1234567);
  });

  it("reads plain numbers and keeps a dot as decimal point", () => {
    expect(parseWholeNumber(" 15000 ")).toBe(15000);
    expect(parseWholeNumber("50.5")).toBe(50.5);
  });

  it("returns NaN for empty or invalid text", () => {
    expect(parseWholeNumber("")).toBeNaN();
    expect(parseWholeNumber("abc")).toBeNaN();
    expect(parseWholeNumber("1.000.000")).toBeNaN();
  });
});

describe("parseOptionalWholeNumber", () => {
  it("returns undefined for an empty field", () => {
    expect(parseOptionalWholeNumber("  ")).toBeUndefined();
    expect(parseOptionalWholeNumber("1,200")).toBe(1200);
  });
});

describe("parseDecimal", () => {
  it("accepts a comma or a dot as decimal separator", () => {
    expect(parseDecimal("0,25")).toBe(0.25);
    expect(parseDecimal("0.25")).toBe(0.25);
    expect(parseDecimal("17,5")).toBe(17.5);
    expect(parseDecimal("17.5")).toBe(17.5);
  });

  it("rejects text mixing both separators", () => {
    expect(parseDecimal("1,234.5")).toBeNaN();
  });

  it("accepts Swiss thousands separators", () => {
    expect(parseDecimal("15'000")).toBe(15000);
    expect(parseDecimal("15 000")).toBe(15000);
    expect(parseDecimal("15 000")).toBe(15000);
  });

  it("returns NaN for empty or invalid text", () => {
    expect(parseDecimal("")).toBeNaN();
    expect(parseDecimal("  ")).toBeNaN();
    expect(parseDecimal("abc")).toBeNaN();
  });

  it("keeps negative numbers (the engine rejects them)", () => {
    expect(parseDecimal("-5")).toBe(-5);
  });
});

describe("parseOptionalDecimal", () => {
  it("returns undefined for an empty field", () => {
    expect(parseOptionalDecimal(" ")).toBeUndefined();
    expect(parseOptionalDecimal("0,2")).toBe(0.2);
  });
});

describe("fieldLabelKey", () => {
  it("maps the shares sum to its own label", () => {
    expect(fieldLabelKey("shares")).toBe("shares.total");
    expect(fieldLabelKey("shares.home")).toBe("shares.home");
    expect(fieldLabelKey("kmPerYear")).toBe("kmPerYear");
  });
});
