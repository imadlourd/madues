import { addDays, daysBetween, firstOfMonth, lastOfMonth, monthOf, stepDate, stepRange, type YearMonth } from "./dates";
import { convert } from "./money";
import type { Currency, IsoDate, Payment, PaymentMethodKind, Rates, Subscription } from "./types";

const WEEKS_PER_YEAR = 52;
const MONTHS_PER_YEAR = 12;
export const FULL_SHARE = 100;

interface Dated {
  date: IsoDate;
  step: number;
}

export const priceAt = (sub: Subscription, date: IsoDate) =>
  sub.priceChanges.find(change => date < change.until)?.priceMinor ?? sub.priceMinor;

const myShare = (sub: Subscription, amountMinor: number) => Math.round((amountMinor * sub.sharePercent) / FULL_SHARE);

export const paymentAmount = (sub: Subscription, date: IsoDate) => myShare(sub, priceAt(sub, date));

export const priceRise = (sub: Subscription) => {
  const first = sub.priceChanges[0]?.priceMinor;
  if (first === undefined || first === 0) return null;
  return (sub.priceMinor - first) / first;
};

const RISE_SHOWN_DAYS = 60;

export const recentRise = (sub: Subscription, today: IsoDate) => {
  const last = sub.priceChanges[sub.priceChanges.length - 1];
  const rise = priceRise(sub);
  if (last === undefined || rise === null || rise <= 0) return null;
  return daysBetween(last.until, today) <= RISE_SHOWN_DAYS ? rise : null;
};

export const isTrial = (sub: Subscription) => sub.trialEndDate !== null;

// what: a price edit that can keep history: a different amount in the same currency.
export const priceMoved = (current: Subscription, next: { priceMinor: number; currency: Subscription["currency"] }) =>
  next.priceMinor !== current.priceMinor && next.currency === current.currency;

const datesBetween = (sub: Subscription, from: IsoDate, to: IsoDate): Dated[] => {
  const { first, last } = stepRange(sub.nextPaymentDate, sub.cycle, from, to);
  const dates: Dated[] = [];
  for (let step = first; step <= last; step++) {
    const date = stepDate(sub.nextPaymentDate, sub.cycle, sub.anchorDay, step);
    if (date < from || date > to) continue;
    if (step < 0 && date < sub.startDate) continue;
    dates.push({ date, step });
  }
  return dates;
};

const statusOf = (date: IsoDate, step: number, today: IsoDate): Payment["status"] => {
  if (step < 0) return "paid";
  return date < today ? "due" : "upcoming";
};

const trialEndIn = (sub: Subscription, from: IsoDate, to: IsoDate, today: IsoDate): Payment[] => {
  const end = sub.trialEndDate;
  if (end === null || end < from || end > to) return [];
  // why: a trial ending today needs its answer today, before the first charge goes through.
  const status = end <= today ? "due" : "upcoming";
  return [
    {
      subscriptionId: sub.id,
      date: end,
      status,
      kind: "trialEnd",
      amountMinor: paymentAmount(sub, end),
    },
  ];
};

const paymentsIn = (sub: Subscription, from: IsoDate, to: IsoDate, today: IsoDate): Payment[] => {
  if (isTrial(sub)) return trialEndIn(sub, from, to, today);
  return datesBetween(sub, from, to).map(({ date, step }) => ({
    subscriptionId: sub.id,
    date,
    status: statusOf(date, step, today),
    kind: "payment" as const,
    amountMinor: paymentAmount(sub, date),
  }));
};

const active = (subs: readonly Subscription[]) => subs.filter(sub => sub.status === "active");

const byDate = (a: Payment, b: Payment) =>
  a.date.localeCompare(b.date) || a.subscriptionId.localeCompare(b.subscriptionId);

export const monthPayments = (subs: readonly Subscription[], month: YearMonth, today: IsoDate): Payment[] =>
  active(subs)
    .flatMap(sub => paymentsIn(sub, firstOfMonth(month), lastOfMonth(month), today))
    .sort(byDate);

export const duePayments = (subs: readonly Subscription[], today: IsoDate): Payment[] =>
  active(subs)
    .flatMap((sub): Payment[] => {
      const date = sub.nextPaymentDate;
      const waiting = isTrial(sub) ? date <= today : date < today;
      if (!waiting) return [];
      const kind = isTrial(sub) ? "trialEnd" : "payment";
      return [{ subscriptionId: sub.id, date, status: "due", kind, amountMinor: paymentAmount(sub, date) }];
    })
    .sort(byDate);

export const upcomingPayments = (subs: readonly Subscription[], month: YearMonth, today: IsoDate, day?: IsoDate) =>
  monthPayments(subs, month, today).filter(
    payment => payment.status === "upcoming" && (day === undefined || payment.date === day)
  );

export type MonthTotal =
  | { kind: "leftToPay"; amountMinor: number }
  | { kind: "dueIn"; amountMinor: number }
  | { kind: "paidIn"; amountMinor: number };

const sumIn = (subs: readonly Subscription[], payments: readonly Payment[], main: Currency, rates: Rates) => {
  const byId = new Map(subs.map(sub => [sub.id, sub]));
  let total = 0;
  for (const payment of payments) {
    const sub = byId.get(payment.subscriptionId);
    if (sub !== undefined && payment.kind === "payment")
      total += convert(payment.amountMinor, sub.currency, main, rates);
  }
  return total;
};

export const monthTotal = (
  subs: readonly Subscription[],
  month: YearMonth,
  today: IsoDate,
  money: { main: Currency; rates: Rates }
): MonthTotal => {
  const { main, rates } = money;
  const current = monthOf(today);
  const isCurrent = current.year === month.year && current.month === month.month;
  if (isCurrent) {
    const due = duePayments(subs, today).filter(payment => payment.date < firstOfMonth(month));
    const thisMonth = monthPayments(subs, month, today).filter(payment => payment.status !== "paid");
    return { kind: "leftToPay", amountMinor: sumIn(subs, [...due, ...thisMonth], main, rates) };
  }
  const payments = monthPayments(subs, month, today);
  if (firstOfMonth(month) > today) return { kind: "dueIn", amountMinor: sumIn(subs, payments, main, rates) };
  return { kind: "paidIn", amountMinor: sumIn(subs, payments, main, rates) };
};

export const averageMonthlyMinor = (sub: Subscription) => {
  const { unit, every } = sub.cycle;
  const price = myShare(sub, sub.priceMinor);
  if (unit === "week") return (price * WEEKS_PER_YEAR) / MONTHS_PER_YEAR / every;
  if (unit === "month") return price / every;
  return price / (MONTHS_PER_YEAR * every);
};

export interface SpendSummary {
  count: number;
  monthlyMinor: number;
  yearlyMinor: number;
  trialCount: number;
  trialMonthlyMinor: number;
  byPayment: { kind: PaymentMethodKind | null; monthlyMinor: number }[];
}

export const spendSummary = (subs: readonly Subscription[], main: Currency, rates: Rates): SpendSummary => {
  const monthlyOf = (sub: Subscription) => convert(averageMonthlyMinor(sub), sub.currency, main, rates);
  const list = active(subs);
  const paying = list.filter(sub => !isTrial(sub));
  const trials = list.filter(isTrial);
  const monthly = paying.reduce((sum, sub) => sum + monthlyOf(sub), 0);
  const perKind = new Map<PaymentMethodKind | null, number>();
  for (const sub of paying)
    perKind.set(sub.payment?.kind ?? null, (perKind.get(sub.payment?.kind ?? null) ?? 0) + monthlyOf(sub));
  return {
    count: paying.length,
    monthlyMinor: Math.round(monthly),
    yearlyMinor: Math.round(monthly * MONTHS_PER_YEAR),
    trialCount: trials.length,
    trialMonthlyMinor: Math.round(trials.reduce((sum, sub) => sum + monthlyOf(sub), 0)),
    byPayment: [...perKind.entries()]
      .map(([kind, value]) => ({ kind, monthlyMinor: Math.round(value) }))
      .sort((a, b) => b.monthlyMinor - a.monthlyMinor),
  };
};

export interface PaidPayment {
  date: IsoDate;
  amountMinor: number;
}

// what: every payment from the first one up to the next payment counts as paid, newest first.
export const paidHistory = (sub: Subscription): PaidPayment[] => {
  if (isTrial(sub) || sub.startDate >= sub.nextPaymentDate) return [];
  return datesBetween(sub, sub.startDate, addDays(sub.nextPaymentDate, -1))
    .filter(dated => dated.step < 0)
    .map(dated => ({ date: dated.date, amountMinor: paymentAmount(sub, dated.date) }))
    .reverse();
};

export const totalSpent = (sub: Subscription) =>
  paidHistory(sub).reduce((sum, payment) => sum + payment.amountMinor, 0);

export const nextAfterPaid = (sub: Subscription) => stepDate(sub.nextPaymentDate, sub.cycle, sub.anchorDay, 1);

export const nextOnOrAfter = (sub: Subscription, today: IsoDate) => {
  if (sub.nextPaymentDate >= today) return sub.nextPaymentDate;
  const upcoming = datesBetween(sub, today, addDays(today, 3 * 366 * sub.cycle.every)).find(dated => dated.step > 0);
  return upcoming?.date ?? today;
};
