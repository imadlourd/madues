import { describe, expect, test } from "bun:test";

import { budgetState, categorySpend, chargesByMonth, monthCharges, type Subscription } from "@/modules/billing";

const money = { main: "MAD" as const, rates: { EUR: 10, USD: 10 } };
const today = "2027-01-15";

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

const subs = [
  sub({ id: "paid", priceMinor: 6000, nextPaymentDate: "2027-02-04", category: "streaming" }),
  sub({ id: "coming", priceMinor: 25_000, nextPaymentDate: "2027-01-20", category: "fitness" }),
  sub({ id: "euro", priceMinor: 100, currency: "EUR", nextPaymentDate: "2027-01-30", category: "cloud" }),
  sub({ id: "yearly", priceMinor: 120_000, cycle: { unit: "year", every: 1 }, nextPaymentDate: "2027-06-10" }),
  sub({ id: "trial", priceMinor: 9900, nextPaymentDate: "2027-01-25", trialEndDate: "2027-01-25" }),
];

describe("monthCharges", () => {
  test("counts paid and coming charges of the month in the main currency, trials as nothing", () => {
    expect(monthCharges(subs, { year: 2027, month: 1 }, today, money)).toBe(6000 + 25_000 + 1000);
  });

  test("a yearly payment counts in its own month", () => {
    expect(monthCharges(subs, { year: 2027, month: 6 }, today, money)).toBe(6000 + 25_000 + 1000 + 120_000);
  });
});

describe("chargesByMonth", () => {
  test("gives twelve months back to this one, then the months ahead", () => {
    const months = chargesByMonth(subs, today, money, { back: 12, ahead: 3 });
    expect(months).toHaveLength(15);
    expect(months[11]).toMatchObject({ month: { year: 2027, month: 1 }, ahead: false });
    expect(months[12]).toMatchObject({ month: { year: 2027, month: 2 }, ahead: true });
    expect(months[0]?.month).toEqual({ year: 2026, month: 2 });
  });
});

describe("categorySpend", () => {
  test("averages each category a month, largest first, without trials", () => {
    expect(categorySpend(subs, money)).toEqual([
      { category: "fitness", monthlyMinor: 25_000 },
      { category: "other", monthlyMinor: 10_000 },
      { category: "streaming", monthlyMinor: 6000 },
      { category: "cloud", monthlyMinor: 1000 },
    ]);
  });
});

describe("budgetState", () => {
  test("is over above the budget, near from 90%, fine below", () => {
    expect(budgetState(81_200, 60_000)).toBe("over");
    expect(budgetState(54_000, 60_000)).toBe("near");
    expect(budgetState(53_999, 60_000)).toBe("fine");
  });
});
