import type { Cycle, IsoDate } from "./types";

const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
const MONTHS_PER_YEAR = 12;

export interface YearMonth {
  year: number;
  month: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

export const isoDate = (year: number, month: number, day: number): IsoDate => `${year}-${pad(month)}-${pad(day)}`;

export const parseIso = (date: IsoDate) => {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return { year, month, day };
};

export const localToday = (now: Date): IsoDate => isoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());

export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

const toDayNumber = (date: IsoDate) => {
  const { year, month, day } = parseIso(date);
  return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);
};

const fromDayNumber = (dayNumber: number): IsoDate => {
  const date = new Date(dayNumber * MS_PER_DAY);
  return isoDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
};

export const addDays = (date: IsoDate, days: number) => fromDayNumber(toDayNumber(date) + days);

export const daysBetween = (from: IsoDate, to: IsoDate) => toDayNumber(to) - toDayNumber(from);

export const addMonths = ({ year, month }: YearMonth, months: number): YearMonth => {
  const index = year * MONTHS_PER_YEAR + (month - 1) + months;
  return { year: Math.floor(index / MONTHS_PER_YEAR), month: (index % MONTHS_PER_YEAR) + 1 };
};

const monthIndex = ({ year, month }: YearMonth) => year * MONTHS_PER_YEAR + month - 1;

export const monthsBetween = (from: YearMonth, to: YearMonth) => monthIndex(to) - monthIndex(from);

export const monthOf = (date: IsoDate): YearMonth => {
  const { year, month } = parseIso(date);
  return { year, month };
};

export const firstOfMonth = ({ year, month }: YearMonth) => isoDate(year, month, 1);

export const lastOfMonth = ({ year, month }: YearMonth) => isoDate(year, month, daysInMonth(year, month));

export const weekdayIndex = (date: IsoDate) => {
  const { year, month, day } = parseIso(date);
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
};

const cycleMonths = (cycle: Cycle) => (cycle.unit === "year" ? cycle.every * MONTHS_PER_YEAR : cycle.every);

export const stepDate = (base: IsoDate, cycle: Cycle, anchorDay: number, step: number): IsoDate => {
  if (step === 0) return base;
  if (cycle.unit === "week") return addDays(base, step * cycle.every * DAYS_PER_WEEK);
  const target = addMonths(monthOf(base), step * cycleMonths(cycle));
  return isoDate(target.year, target.month, Math.min(anchorDay, daysInMonth(target.year, target.month)));
};

export const stepRange = (base: IsoDate, cycle: Cycle, from: IsoDate, to: IsoDate) => {
  if (cycle.unit === "week") {
    const span = cycle.every * DAYS_PER_WEEK;
    return { first: Math.floor(daysBetween(base, from) / span) - 1, last: Math.ceil(daysBetween(base, to) / span) + 1 };
  }
  const span = cycleMonths(cycle);
  return {
    first: Math.floor(monthsBetween(monthOf(base), monthOf(from)) / span) - 1,
    last: Math.ceil(monthsBetween(monthOf(base), monthOf(to)) / span) + 1,
  };
};

export const calendarWeeks = (month: YearMonth): IsoDate[][] => {
  const first = firstOfMonth(month);
  const start = addDays(first, -weekdayIndex(first));
  const days = daysBetween(start, lastOfMonth(month)) + 1;
  const count = Math.ceil(days / DAYS_PER_WEEK);
  return Array.from({ length: count }, (_, week) =>
    Array.from({ length: DAYS_PER_WEEK }, (_unused, day) => addDays(start, week * DAYS_PER_WEEK + day))
  );
};
