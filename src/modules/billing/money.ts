import type { Currency, Rates } from "./types";

export const MINOR_PER_MAJOR = 100;

const madPerUnit = (currency: Currency, rates: Rates) => (currency === "MAD" ? 1 : rates[currency]);

export const priceInMain = (price: { priceMinor: number; currency: Currency }, main: Currency, rates: Rates) =>
  convert(price.priceMinor, price.currency, main, rates);

export const convert = (amountMinor: number, from: Currency, to: Currency, rates: Rates) => {
  if (from === to) return amountMinor;
  return Math.round((amountMinor * madPerUnit(from, rates)) / madPerUnit(to, rates));
};

export const parseMinor = (text: string) => {
  const normalised = text.trim().replace(",", ".");
  if (!/^\d+(\.\d{0,2})?$/.test(normalised)) return null;
  return Math.round(Number(normalised) * MINOR_PER_MAJOR);
};

export const minorToInput = (amountMinor: number) => (amountMinor / MINOR_PER_MAJOR).toFixed(2);
