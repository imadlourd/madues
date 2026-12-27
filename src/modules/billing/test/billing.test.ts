import { describe, expect, test } from "bun:test";

import {
  calendarWeeks,
  duePayments,
  monthPayments,
  monthTotal,
  nextOnOrAfter,
  paidHistory,
  parseMinor,
  planReminders,
  priceRise,
  spendSummary,
  stepDate,
  totalSpent,
  upcomingPayments,
  type Subscription,
} from "@/modules/billing";

const rates = { EUR: 10.8, USD: 9.3 };
const today = "2026-12-24";
const december = { year: 2026, month: 12 };

const sub = (overrides: Partial<Subscription> & Pick<Subscription, "id" | "nextPaymentDate">): Subscription => ({
  name: overrides.id,
  domain: null,
  priceMinor: 1000,
  currency: "MAD",
  cycle: { unit: "month", every: 1 },
  anchorDay: Number(overrides.nextPaymentDate.slice(8)),
  startDate: "2026-01-01",
  remind: true,
  reminderDays: null,
  note: "",
  status: "active",
  category: "other",
  payment: null,
  trialEndDate: null,
  sharePercent: 100,
  shareWith: "",
  priceChanges: [],
  renewalKeptFor: null,
  ...overrides,
});

const example = [
  sub({ id: "gym", priceMinor: 25_000, nextPaymentDate: "2027-01-01" }),
  sub({ id: "netflix", priceMinor: 6500, nextPaymentDate: "2027-01-05" }),
  sub({ id: "spotify", priceMinor: 4900, nextPaymentDate: "2026-12-22" }),
  sub({ id: "icloud", priceMinor: 99, currency: "EUR", nextPaymentDate: "2026-12-26" }),
  sub({ id: "claude", priceMinor: 2000, currency: "USD", nextPaymentDate: "2026-12-28" }),
  sub({ id: "shahid", priceMinor: 4500, nextPaymentDate: "2026-12-31" }),
  sub({
    id: "domain",
    priceMinor: 1200,
    currency: "EUR",
    cycle: { unit: "year", every: 1 },
    nextPaymentDate: "2027-01-14",
  }),
];

describe("payment dates", () => {
  test("a monthly payment on the 31st lands on the last day of shorter months and returns to the 31st", () => {
    const cycle = { unit: "month", every: 1 } as const;
    expect(stepDate("2026-01-31", cycle, 31, 1)).toBe("2026-02-28");
    expect(stepDate("2026-01-31", cycle, 31, 2)).toBe("2026-03-31");
    expect(stepDate("2026-02-28", cycle, 31, 1)).toBe("2026-03-31");
  });

  test("a yearly payment on 29 February falls on the 28th in other years", () => {
    expect(stepDate("2028-02-29", { unit: "year", every: 1 }, 29, 1)).toBe("2029-02-28");
  });

  test("every 2 weeks steps 14 days, backwards too", () => {
    expect(stepDate("2026-12-24", { unit: "week", every: 2 }, 24, 1)).toBe("2027-01-07");
    expect(stepDate("2026-12-24", { unit: "week", every: 2 }, 24, -1)).toBe("2026-12-10");
  });

  test("every 3 months skips the months between", () => {
    expect(stepDate("2026-11-15", { unit: "month", every: 3 }, 15, 1)).toBe("2027-02-15");
  });

  test("a month's calendar starts on the Monday before the 1st and ends on the Sunday after the last day", () => {
    const weeks = calendarWeeks({ year: 2026, month: 12 });
    expect(weeks.length).toBe(5);
    expect(weeks[0]?.[0]).toBe("2026-11-30");
    expect(weeks[4]?.[6]).toBe("2027-01-03");
  });
});

describe("a month of payments", () => {
  test("earlier payments this month count as paid, a passed unconfirmed one as due, the rest upcoming", () => {
    const statuses = Object.fromEntries(monthPayments(example, december, today).map(p => [p.subscriptionId, p.status]));
    expect(statuses).toEqual({
      gym: "paid",
      netflix: "paid",
      spotify: "due",
      icloud: "upcoming",
      claude: "upcoming",
      shahid: "upcoming",
    });
  });

  test("no payment is shown before the subscription was added", () => {
    const added = sub({ id: "new", nextPaymentDate: "2027-01-05", startDate: "2026-12-20" });
    expect(monthPayments([added], december, today)).toEqual([]);
  });

  test("a cancelled subscription has no payments", () => {
    expect(
      monthPayments([sub({ id: "x", nextPaymentDate: "2026-12-26", status: "cancelled" })], december, today)
    ).toEqual([]);
  });

  test("a weekly subscription pays on every matching day of the month", () => {
    const weekly = sub({ id: "w", nextPaymentDate: "2026-12-10", cycle: { unit: "week", every: 1 } });
    expect(monthPayments([weekly], december, today).map(p => `${p.date} ${p.status}`)).toEqual([
      "2026-12-03 paid",
      "2026-12-10 due",
      "2026-12-17 due",
      "2026-12-24 upcoming",
      "2026-12-31 upcoming",
    ]);
  });

  test("upcoming can be narrowed to one day", () => {
    expect(upcomingPayments(example, december, today, "2026-12-28").map(p => p.subscriptionId)).toEqual(["claude"]);
  });

  test("a payment from last month that is still unconfirmed is due", () => {
    const late = sub({ id: "late", nextPaymentDate: "2026-11-30" });
    expect(duePayments([late, ...example], today).map(p => p.subscriptionId)).toEqual(["late", "spotify"]);
  });
});

describe("totals in the main currency", () => {
  test("left to pay this month is the due payment plus the rest of the month, converted", () => {
    expect(monthTotal(example, december, today, { main: "MAD", rates })).toEqual({
      kind: "leftToPay",
      amountMinor: 4900 + 1069 + 18_600 + 4500,
    });
  });

  test("an unconfirmed payment from last month still counts as left to pay", () => {
    const late = sub({ id: "late", nextPaymentDate: "2026-11-30", priceMinor: 500 });
    expect(monthTotal([late], december, today, { main: "MAD", rates }).amountMinor).toBe(500 + 500);
  });

  test("a later month shows what falls due then", () => {
    expect(monthTotal(example, { year: 2027, month: 1 }, today, { main: "MAD", rates })).toEqual({
      kind: "dueIn",
      amountMinor: 25_000 + 6500 + 4900 + 1069 + 18_600 + 4500 + 12_960,
    });
  });

  test("an earlier month shows what was paid", () => {
    expect(monthTotal(example, { year: 2026, month: 11 }, today, { main: "MAD", rates }).kind).toBe("paidIn");
  });

  test("the summary spreads weekly and yearly prices over a month", () => {
    const weekly = sub({ id: "w", priceMinor: 1200, cycle: { unit: "week", every: 1 }, nextPaymentDate: "2026-12-28" });
    const yearly = sub({ id: "y", priceMinor: 1200, cycle: { unit: "year", every: 1 }, nextPaymentDate: "2027-03-01" });
    expect(spendSummary([weekly, yearly], "MAD", rates)).toMatchObject({
      count: 2,
      monthlyMinor: 5200 + 100,
      yearlyMinor: 63_600,
    });
  });

  test("the summary splits the monthly cost by payment method, largest first", () => {
    const play = sub({
      id: "p",
      priceMinor: 3000,
      nextPaymentDate: "2027-01-02",
      payment: { kind: "googlePlay", detail: "" },
    });
    const card = sub({
      id: "c",
      priceMinor: 5000,
      nextPaymentDate: "2027-01-03",
      payment: { kind: "card", detail: "4242" },
    });
    const none = sub({ id: "n", priceMinor: 1000, nextPaymentDate: "2027-01-04" });
    expect(spendSummary([play, card, none], "MAD", rates).byPayment).toEqual([
      { kind: "card", monthlyMinor: 5000 },
      { kind: "googlePlay", monthlyMinor: 3000 },
      { kind: null, monthlyMinor: 1000 },
    ]);
  });

  test("a different main currency converts through MAD", () => {
    const claude = sub({ id: "c", priceMinor: 2000, currency: "USD", nextPaymentDate: "2026-12-28" });
    expect(spendSummary([claude], "EUR", rates).monthlyMinor).toBe(1722);
  });
});

describe("confirming and restoring", () => {
  test("a restored subscription keeps today, or moves a weekly one to its next date", () => {
    expect(nextOnOrAfter(sub({ id: "b", nextPaymentDate: "2026-12-24" }), today)).toBe("2026-12-24");
    expect(
      nextOnOrAfter(sub({ id: "w", nextPaymentDate: "2026-12-03", cycle: { unit: "week", every: 2 } }), today)
    ).toBe("2026-12-31");
  });
});

describe("amounts", () => {
  test("a typed price accepts a comma and refuses anything else", () => {
    expect(parseMinor("19,99")).toBe(1999);
    expect(parseMinor("20")).toBe(2000);
    expect(parseMinor("1,5")).toBe(150);
    expect(parseMinor("1.999")).toBeNull();
    expect(parseMinor("abc")).toBeNull();
  });
});

describe("reminders", () => {
  const settings = { days: [1], hour: 9, minute: 0 };

  test("a reminder whose moment has passed is skipped, the next payments are planned", () => {
    const netflix = sub({ id: "n", nextPaymentDate: "2026-12-25" });
    const planned = planReminders([netflix], settings, new Date(2026, 11, 24, 10, 0));
    expect(planned.map(r => r.paymentDate)).toEqual(["2027-01-25", "2027-02-25", "2027-03-25"]);
    expect(planned[0]?.at).toEqual(new Date(2027, 0, 24, 9, 0));
  });

  test("on the day means the reminder comes the same morning", () => {
    const due = sub({ id: "d", nextPaymentDate: "2026-12-26" });
    const [first] = planReminders([due], { days: [0], hour: 9, minute: 0 }, new Date(2026, 11, 24));
    expect(first?.at).toEqual(new Date(2026, 11, 26, 9, 0));
  });

  test("a subscription with its reminder off or cancelled gets none", () => {
    const off = sub({ id: "a", nextPaymentDate: "2027-01-10", remind: false });
    const cancelled = sub({ id: "b", nextPaymentDate: "2027-01-10", status: "cancelled" });
    expect(planReminders([off, cancelled], settings, new Date(2026, 11, 24))).toEqual([]);
  });
});

describe("v2: trials, shares, price history and reminder lists", () => {
  test("a trial has only its end date, costs nothing, and counts apart in the summary", () => {
    const trial = sub({ id: "t", priceMinor: 11_900, nextPaymentDate: "2026-12-28", trialEndDate: "2026-12-28" });
    const payments = monthPayments([trial], { year: 2026, month: 12 }, today);
    expect(payments.map(p => `${p.date} ${p.kind}`)).toEqual(["2026-12-28 trialEnd"]);
    expect(monthTotal([trial], { year: 2026, month: 12 }, today, { main: "MAD", rates }).amountMinor).toBe(0);
    const summary = spendSummary([trial], "MAD", rates);
    expect([summary.count, summary.trialCount, summary.trialMonthlyMinor]).toEqual([0, 1, 11_900]);
  });

  test("a trial ending today, or already ended, waits for an answer", () => {
    const ended = sub({ id: "t", nextPaymentDate: "2026-12-20", trialEndDate: "2026-12-20" });
    const endsToday = sub({ id: "u", nextPaymentDate: today, trialEndDate: today });
    expect(duePayments([ended, endsToday], today).map(p => p.subscriptionId)).toEqual(["t", "u"]);
    expect(upcomingPayments([endsToday], { year: 2026, month: 12 }, today)).toEqual([]);
  });

  test("a shared subscription counts only the person's share, everywhere", () => {
    const spotify = sub({ id: "s", priceMinor: 4900, nextPaymentDate: "2026-12-26", sharePercent: 50 });
    expect(monthTotal([spotify], { year: 2026, month: 12 }, today, { main: "MAD", rates }).amountMinor).toBe(2450);
    expect(spendSummary([spotify], "MAD", rates).monthlyMinor).toBe(2450);
  });

  test("payments before a price change keep the old price, later ones take the new", () => {
    const netflix = sub({
      id: "n",
      priceMinor: 11_900,
      nextPaymentDate: "2027-01-05",
      startDate: "2026-10-01",
      priceChanges: [{ until: "2026-12-10", priceMinor: 9900 }],
    });
    expect(monthTotal([netflix], { year: 2026, month: 11 }, today, { main: "MAD", rates }).amountMinor).toBe(9900);
    expect(monthTotal([netflix], { year: 2027, month: 1 }, today, { main: "MAD", rates }).amountMinor).toBe(11_900);
    expect(priceRise(netflix)).toBeCloseTo(0.202, 3);
  });

  test("each reminder day of a subscription is planned, and a trial warns 3 and 1 days before its end", () => {
    const domain = sub({
      id: "d",
      nextPaymentDate: "2027-03-15",
      cycle: { unit: "year", every: 1 },
      reminderDays: [7, 1],
    });
    const trial = sub({ id: "t", nextPaymentDate: "2027-01-10", trialEndDate: "2027-01-10" });
    const planned = planReminders([domain, trial], { days: [1], hour: 9, minute: 0 }, new Date(2026, 11, 24));
    expect(
      planned
        .filter(r => r.subscriptionId === "d")
        .slice(0, 2)
        .map(r => r.daysBefore)
    ).toEqual([7, 1]);
    expect(planned.filter(r => r.subscriptionId === "t").map(r => `${r.kind} ${r.daysBefore}`)).toEqual([
      "trialEnd 3",
      "trialEnd 1",
    ]);
  });
});

describe("total spent", () => {
  const yearly = sub({ id: "music", priceMinor: 10_000, nextPaymentDate: "2027-01-15", startDate: "2026-01-15" });

  test("counts every payment from the first one up to the next payment", () => {
    const paid = paidHistory(yearly);
    expect(paid).toHaveLength(12);
    expect(paid[0]?.date).toBe("2026-12-15");
    expect(paid.at(-1)?.date).toBe("2026-01-15");
    expect(totalSpent(yearly)).toBe(120_000);
  });

  test("counts each payment at the price of its time", () => {
    const raised = { ...yearly, priceMinor: 12_000, priceChanges: [{ until: "2026-07-01", priceMinor: 10_000 }] };
    expect(totalSpent(raised)).toBe(6 * 10_000 + 6 * 12_000);
  });

  test("counts only my share of a shared subscription", () => {
    expect(totalSpent({ ...yearly, sharePercent: 50 })).toBe(60_000);
  });

  test("a trial has paid nothing yet", () => {
    expect(paidHistory({ ...yearly, trialEndDate: "2027-01-15" })).toEqual([]);
  });
});
