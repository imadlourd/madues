import { describe, expect, test } from "bun:test";

import { parseLatestRates } from "@/api/rates";

describe("parseLatestRates", () => {
  test("turns 'euros per dirham' into dirhams per euro and per dollar", () => {
    const parsed = parseLatestRates({ date: "2026-12-26", mad: { eur: 0.090_698_884, usd: 0.097_134_967 } });
    expect(parsed).toEqual({ date: "2026-12-26", madPerUnit: { EUR: 11.0255, USD: 10.295 } });
  });

  test("rejects an answer without both rates", () => {
    expect(() => parseLatestRates({ date: "2026-12-26", mad: { eur: 0.09 } })).toThrow();
    expect(() => parseLatestRates("not json")).toThrow();
  });
});
