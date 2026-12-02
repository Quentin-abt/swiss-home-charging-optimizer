import { describe, expect, it } from "vitest";

import {
  fromSearchParams,
  toSearchParams,
  type SimulationParams,
} from "./url-params";

const PARAMS: SimulationParams = {
  inputs: {
    kmPerYear: 15000,
    consumptionKWhPer100km: 17,
    shares: { home: 0, work: 0.3, publicAC: 0.35, publicDC: 0.35 },
    monthlySurcharge: 40,
  },
  assumptions: {
    prices: { home: 0.286465, work: 0, publicAC: 0.5, publicDC: 0.59 },
    efficiencies: { ac: 0.89, dc: 0.95 },
    smartChargingReduction: 0.2,
  },
  homePrice: {
    source: "elcom",
    municipality: "Neuchâtel",
    operator: "Viteos SA",
  },
};

describe("toSearchParams", () => {
  it("writes readable keys, shares as percentages", () => {
    expect(toSearchParams(PARAMS).toString()).toBe(
      "km=15000&c=17&home=0&work=30&ac=35&dc=35&f=40" +
        "&p_home=0.286465&p_work=0&p_ac=0.5&p_dc=0.59&eta_ac=0.89&eta_dc=0.95" +
        "&src=elcom&commune=Neuch%C3%A2tel&op=Viteos+SA",
    );
  });

  it("removes floating-point noise", () => {
    const search = toSearchParams({
      ...PARAMS,
      inputs: {
        ...PARAMS.inputs,
        shares: {
          home: 0,
          work: 0.3,
          publicAC: 0.7 * 0.5,
          publicDC: 0.1 + 0.2 + 0.05,
        },
      },
    });
    expect(search.get("dc")).toBe("35");
  });

  it("writes the smart-charging price only when given", () => {
    expect(toSearchParams(PARAMS).has("p_smart")).toBe(false);
    const withSmart = toSearchParams({
      ...PARAMS,
      inputs: { ...PARAMS.inputs, smartChargingPrice: 0.2 },
    });
    expect(withSmart.get("p_smart")).toBe("0.2");
  });
});

describe("fromSearchParams", () => {
  it("reads back what toSearchParams wrote (round trip)", () => {
    const result = fromSearchParams(toSearchParams(PARAMS));
    expect(result).toEqual({ ok: true, params: PARAMS });
  });

  it("keeps an optional smart price and omits missing names", () => {
    const search = toSearchParams({
      ...PARAMS,
      inputs: { ...PARAMS.inputs, smartChargingPrice: 0.2 },
      homePrice: { source: "fallback" },
    });
    const result = fromSearchParams(search);
    expect(result.ok && result.params.inputs.smartChargingPrice).toBe(0.2);
    expect(result.ok && result.params.homePrice).toEqual({
      source: "fallback",
      municipality: undefined,
      operator: undefined,
    });
  });

  it("rejects missing, empty or non-numeric values", () => {
    const search = toSearchParams(PARAMS);
    search.delete("km");
    search.set("c", "");
    search.set("p_ac", "abc");
    search.set("src", "unknown");
    expect(fromSearchParams(search)).toEqual({
      ok: false,
      missingOrInvalid: ["src", "km", "c", "p_ac"],
    });
  });

  it("rejects an empty query string", () => {
    const result = fromSearchParams(new URLSearchParams());
    expect(result.ok).toBe(false);
  });

  it("leaves range checks to the engine (negative values are parsed)", () => {
    const search = toSearchParams(PARAMS);
    search.set("km", "-5");
    const result = fromSearchParams(search);
    expect(result.ok && result.params.inputs.kmPerYear).toBe(-5);
  });
});
