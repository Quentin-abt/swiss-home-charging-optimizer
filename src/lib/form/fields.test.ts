import { describe, expect, it } from "vitest";

import { fieldLabelKey, parseDecimal, parseOptionalDecimal } from "./fields";

describe("parseDecimal", () => {
  it("accepts a comma or a dot as decimal separator", () => {
    expect(parseDecimal("0,25")).toBe(0.25);
    expect(parseDecimal("0.25")).toBe(0.25);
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
