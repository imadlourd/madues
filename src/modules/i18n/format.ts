import { MINOR_PER_MAJOR, parseIso, weekdayIndex, type Currency, type IsoDate } from "@/modules/billing";

import { ar } from "./ar";
import { en } from "./en";
import { fr } from "./fr";
import { currencyLabel, formatMinor, formatMoney, localiseDigits, type DigitStyle, type Language } from "./numbers";
import type { Strings } from "./strings";

const STRINGS: Record<Language, Strings> = { en, fr, ar };

export const makeLocale = (language: Language, chosenDigits: DigitStyle) => {
  const strings = STRINGS[language];
  const digits: DigitStyle = language === "ar" ? chosenDigits : "western";
  const num = (value: number) => localiseDigits(String(value), digits);
  const pad = (value: number) => localiseDigits(String(value).padStart(2, "0"), digits);
  const pick = (list: readonly string[], index: number) => list[index] ?? "";

  return {
    language,
    digits,
    s: strings,
    num,
    money: (amountMinor: number, currency: Currency) => formatMoney(amountMinor, currency, language, digits),
    amount: (amountMinor: number) => formatMinor(amountMinor, language, digits),
    currency: (currency: Currency) => currencyLabel(currency, language),
    percent: (fraction: number) => `${localiseDigits(String(Math.round(fraction * 100)), digits)}%`,
    percentChange: (fraction: number) => {
      const percent = Math.round(fraction * 100);
      return `${percent > 0 ? "+" : ""}${localiseDigits(String(percent), digits)}%`;
    },
    time: (hour: number, minute: number) => `${pad(hour)}:${pad(minute)}`,
    monthName: (month: number) => pick(strings.months, month - 1),
    weekdayShort: (index: number) => pick(strings.weekdaysShort, index),
    shortDate: (date: IsoDate) => {
      const { month, day } = parseIso(date);
      return `${pick(strings.weekdaysShort, weekdayIndex(date))} ${num(day)} ${pick(strings.monthsShort, month - 1)}`;
    },
    dayMonthYear: (date: IsoDate) => {
      const { year, month, day } = parseIso(date);
      return `${num(day)} ${pick(strings.monthsShort, month - 1)} ${num(year)}`;
    },
    monthYear: (date: IsoDate) => {
      const { year, month } = parseIso(date);
      return `${pick(strings.months, month - 1)} ${num(year)}`;
    },
    longDate: (date: IsoDate) => {
      const { year, month, day } = parseIso(date);
      return `${pick(strings.weekdays, weekdayIndex(date))} ${num(day)} ${pick(strings.months, month - 1)} ${num(year)}`;
    },
    rate: (currency: Currency, madPerUnit: number, main: Currency) =>
      `1 ${currencyLabel(currency, language)} = ${formatMinor(Math.round(madPerUnit * MINOR_PER_MAJOR), language, digits)} ${currencyLabel(main, language)}`,
  };
};

export type Locale = ReturnType<typeof makeLocale>;
