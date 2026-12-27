import { publicApi } from "@/api/lib/client";
import { isRecord } from "@/utils/is-record";

import type { LatestRates } from "./rates.types";

// what: a free daily rates service that needs no account; the second address is its documented mirror.
const SOURCES = [
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/mad.json",
  "https://latest.currency-api.pages.dev/v1/currencies/mad.json",
] as const;

const RATE_DECIMALS = 10_000;

const perMad = (value: unknown) => (typeof value === "number" && value > 0 ? value : null);

const roundRate = (madPerUnit: number) => Math.round(madPerUnit * RATE_DECIMALS) / RATE_DECIMALS;

export const parseLatestRates = (data: unknown): LatestRates => {
  const mad = isRecord(data) && isRecord(data.mad) ? data.mad : {};
  const eur = perMad(mad.eur);
  const usd = perMad(mad.usd);
  const date = isRecord(data) && typeof data.date === "string" ? data.date : null;
  if (eur === null || usd === null || date === null) throw new Error("The rates service sent an unexpected answer");
  return { date, madPerUnit: { EUR: roundRate(1 / eur), USD: roundRate(1 / usd) } };
};

const fetchFrom = (url: string, signal: AbortSignal) =>
  publicApi.get<LatestRates>(url, { signal, parse: parseLatestRates });

export const fetchLatestRates = async (signal: AbortSignal) => {
  try {
    return await fetchFrom(SOURCES[0], signal);
  } catch (error) {
    if (signal.aborted) throw error;
    return fetchFrom(SOURCES[1], signal);
  }
};
