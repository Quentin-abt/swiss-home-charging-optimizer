import { describe, expect, it } from "vitest";

import { fromRightsParams, toRightsQuery } from "./rights-params";

describe("toRightsQuery", () => {
  it("passes the municipality and positive savings", () => {
    expect(
      toRightsQuery({ municipality: "Emmen", annualSavings: 700 }),
    ).toEqual({
      commune: "Emmen",
      savings: "700",
    });
  });

  it("omits missing values and non-positive savings", () => {
    expect(toRightsQuery({})).toEqual({});
    expect(
      toRightsQuery({ municipality: "Emmen", annualSavings: -250 }),
    ).toEqual({
      commune: "Emmen",
    });
    expect(toRightsQuery({ annualSavings: 0 })).toEqual({});
  });
});

describe("fromRightsParams", () => {
  it("reads back what toRightsQuery wrote", () => {
    const search = new URLSearchParams(
      toRightsQuery({ municipality: "Neuchâtel", annualSavings: 1250 }),
    );
    expect(fromRightsParams(search)).toEqual({
      municipality: "Neuchâtel",
      annualSavings: 1250,
    });
  });

  it("ignores negative, zero, empty or non-numeric savings", () => {
    for (const savings of ["-255", "0", "", "abc"]) {
      expect(fromRightsParams(new URLSearchParams({ savings }))).toEqual({
        municipality: undefined,
        annualSavings: undefined,
      });
    }
  });

  it("ignores a blank municipality and unknown parameters", () => {
    expect(
      fromRightsParams(
        new URLSearchParams({ commune: "  ", maxSurcharge: "59" }),
      ),
    ).toEqual({ municipality: undefined, annualSavings: undefined });
  });
});
