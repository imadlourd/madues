import { describe, expect, test } from "bun:test";

import { daysUntilRenewal, planRenewalChecks, type Subscription } from "@/modules/billing";

const sub = (overrides: Partial<Subscription> & Pick<Subscription, "id" | "nextPaymentDate">): Subscription => ({
  name: overrides.id,
  domain: null,
  priceMinor: 6500,
  currency: "MAD",
  cycle: { unit: "month", every: 1 },
  anchorDay: Number(overrides.nextPaymentDate.slice(8)),
  startDate: "2026-01-01",
  remind: true,
  reminderDays: null,
  note: "",
  status: "active",
  category: "streaming",
  payment: null,
  trialEndDate: null,
  sharePercent: 100,
  shareWith: "",
  priceChanges: [],
  renewalKeptFor: null,
  ...overrides,
});

const time = { hour: 9, minute: 0 };
const now = new Date(2027, 0, 1, 12, 0);

describe("planRenewalChecks", () => {
  test("asks 7 and 3 days before the next payment, at the reminder time", () => {
    const checks = planRenewalChecks([sub({ id: "netflix", nextPaymentDate: "2027-01-15" })], time, now);
    expect(checks.map(check => [check.daysBefore, check.at.getDate(), check.at.getHours()])).toEqual([
      [7, 8, 9],
      [3, 12, 9],
    ]);
  });

  test("skips a question whose moment has passed", () => {
    const checks = planRenewalChecks([sub({ id: "netflix", nextPaymentDate: "2027-01-06" })], time, now);
    expect(checks.map(check => check.daysBefore)).toEqual([3]);
  });

  test("asks nothing once kept, for trials, or for cancelled subscriptions", () => {
    const subs = [
      sub({ id: "kept", nextPaymentDate: "2027-01-15", renewalKeptFor: "2027-01-15" }),
      sub({ id: "trial", nextPaymentDate: "2027-01-15", trialEndDate: "2027-01-15" }),
      sub({ id: "gone", nextPaymentDate: "2027-01-15", status: "cancelled" }),
    ];
    expect(planRenewalChecks(subs, time, now)).toEqual([]);
  });

  test("a kept answer for the last payment does not silence the next one", () => {
    const checks = planRenewalChecks(
      [sub({ id: "netflix", nextPaymentDate: "2027-02-15", renewalKeptFor: "2027-01-15" })],
      time,
      now
    );
    expect(checks).toHaveLength(2);
  });

  test("the first payment of a new subscription is not a renewal", () => {
    const fresh = sub({ id: "new", nextPaymentDate: "2027-01-15", startDate: "2027-01-15" });
    expect(planRenewalChecks([fresh], time, now)).toEqual([]);
    expect(daysUntilRenewal(fresh, "2027-01-10")).toBeNull();
  });

  test("a weekly payment only gets the 3-day question", () => {
    const weekly = sub({ id: "gym", nextPaymentDate: "2027-01-15", cycle: { unit: "week", every: 1 } });
    expect(planRenewalChecks([weekly], time, now).map(check => check.daysBefore)).toEqual([3]);
  });
});

describe("daysUntilRenewal", () => {
  test("counts down inside the last 7 days, nothing earlier or once kept", () => {
    expect(daysUntilRenewal(sub({ id: "a", nextPaymentDate: "2027-01-06" }), "2027-01-01")).toBe(5);
    expect(daysUntilRenewal(sub({ id: "b", nextPaymentDate: "2027-01-20" }), "2027-01-01")).toBeNull();
    const kept = sub({ id: "c", nextPaymentDate: "2027-01-06", renewalKeptFor: "2027-01-06" });
    expect(daysUntilRenewal(kept, "2027-01-01")).toBeNull();
  });
});
