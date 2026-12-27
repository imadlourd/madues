import { addMonths, monthOf, type YearMonth } from "./dates";
import { convert } from "./money";
import { averageMonthlyMinor, monthPayments } from "./payments";
import type { Category, Currency, IsoDate, Rates, Subscription } from "./types";

interface Money {
  main: Currency;
  rates: Rates;
}

export interface MonthCharges {
  month: YearMonth;
  amountMinor: number;
  ahead: boolean;
}

export type BudgetState = "over" | "near" | "fine";

const NEAR_SHARE = 0.9;

// what: everything charged in a calendar month, paid or not, in the main currency; trials cost nothing yet.
export const monthCharges = (subs: readonly Subscription[], month: YearMonth, today: IsoDate, money: Money) => {
  const byId = new Map(subs.map(sub => [sub.id, sub]));
  return monthPayments(subs, month, today)
    .filter(payment => payment.kind === "payment")
    .reduce((sum, payment) => {
      const sub = byId.get(payment.subscriptionId);
      return sub === undefined ? sum : sum + convert(payment.amountMinor, sub.currency, money.main, money.rates);
    }, 0);
};

export const chargesByMonth = (
  subs: readonly Subscription[],
  today: IsoDate,
  money: Money,
  span: { back: number; ahead: number }
): MonthCharges[] => {
  const current = monthOf(today);
  return Array.from({ length: span.back + span.ahead }, (_, index) => {
    const offset = index - span.back + 1;
    const month = addMonths(current, offset);
    return { month, amountMinor: monthCharges(subs, month, today, money), ahead: offset > 0 };
  });
};

export const categorySpend = (subs: readonly Subscription[], money: Money) => {
  const totals = new Map<Category, number>();
  for (const sub of subs) {
    if (sub.status !== "active" || sub.trialEndDate !== null) continue;
    const monthly = convert(averageMonthlyMinor(sub), sub.currency, money.main, money.rates);
    totals.set(sub.category, (totals.get(sub.category) ?? 0) + monthly);
  }
  return [...totals.entries()]
    .map(([category, value]) => ({ category, monthlyMinor: Math.round(value) }))
    .sort((a, b) => b.monthlyMinor - a.monthlyMinor);
};

export const budgetState = (chargesMinor: number, budgetMinor: number): BudgetState => {
  if (chargesMinor > budgetMinor) return "over";
  return chargesMinor >= budgetMinor * NEAR_SHARE ? "near" : "fine";
};
