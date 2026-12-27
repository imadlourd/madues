import { beforeEach, describe, expect, test } from "bun:test";

import { monthPayments } from "@/modules/billing";
import {
  migrateSubscriptions,
  subscriptions$,
  subscriptionsActions,
  type SubscriptionDraft,
} from "@/stores/subscriptions-store";

const draft = (nextPaymentDate: string): SubscriptionDraft => ({
  name: "Claude Pro",
  domain: "claude.ai",
  priceMinor: 2000,
  currency: "USD",
  cycle: { unit: "month", every: 1 },
  nextPaymentDate,
  startDate: nextPaymentDate,
  remind: true,
  reminderDays: null,
  note: "",
  category: "ai",
  payment: null,
  trialEndDate: null,
  sharePercent: 100,
  shareWith: "",
});

beforeEach(() => {
  subscriptionsActions.reset();
});

describe("subscriptionsActions", () => {
  test("Keep it answers only the payment it was asked about", () => {
    const id = subscriptionsActions.add(draft("2027-01-15"));
    subscriptionsActions.answerReminder(id, "keep", "2026-12-15", "2027-01-08");
    expect(subscriptions$.byId[id]?.renewalKeptFor.get()).toBeNull();
    subscriptionsActions.answerReminder(id, "keep", "2027-01-15", "2027-01-08");
    expect(subscriptions$.byId[id]?.renewalKeptFor.get()).toBe("2027-01-15");
  });

  test("an old subscription keeps its first payment date, so earlier payments count as paid", () => {
    const id = subscriptionsActions.add({ ...draft("2027-01-10"), startDate: "2026-07-10" });
    expect(subscriptions$.byId[id]?.startDate.get()).toBe("2026-07-10");
    const later = subscriptionsActions.add({ ...draft("2027-01-10"), startDate: "2027-03-01" });
    expect(subscriptions$.byId[later]?.startDate.get()).toBe("2027-01-10");
  });

  test("Paid on a payment from the 31st keeps the 31st after a short month", () => {
    const id = subscriptionsActions.add(draft("2027-01-31"));
    subscriptionsActions.markPaid(id);
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-02-28");
    subscriptionsActions.markPaid(id);
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-03-31");
  });

  test("editing the date moves the day payments fall on", () => {
    const id = subscriptionsActions.add(draft("2027-01-31"));
    subscriptionsActions.update(id, draft("2027-02-10"), "fix", "2027-02-01");
    subscriptionsActions.markPaid(id);
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-03-10");
  });

  test("a subscription added with a past date still shows that payment as paid after Paid", () => {
    const id = subscriptionsActions.add(draft("2026-12-20"));
    subscriptionsActions.markPaid(id);
    const december = monthPayments(Object.values(subscriptions$.byId.get()), { year: 2026, month: 12 }, "2026-12-24");
    expect(december.map(p => `${p.date} ${p.status}`)).toEqual(["2026-12-20 paid"]);
  });

  test("editing only the name keeps payments on the 31st", () => {
    const id = subscriptionsActions.add(draft("2027-01-31"));
    subscriptionsActions.markPaid(id);
    subscriptionsActions.update(id, { ...draft("2027-02-28"), name: "Claude Max" }, "fix", "2027-02-01");
    subscriptionsActions.markPaid(id);
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-03-31");
  });

  test("switching a weekly subscription to monthly keeps the date it was on", () => {
    const id = subscriptionsActions.add({ ...draft("2027-01-03"), cycle: { unit: "week", every: 1 } });
    subscriptionsActions.markPaid(id);
    subscriptionsActions.markPaid(id);
    subscriptionsActions.update(id, draft("2027-01-17"), "fix", "2027-02-01");
    const january = monthPayments(Object.values(subscriptions$.byId.get()), { year: 2027, month: 1 }, "2027-01-10");
    expect(january.filter(p => p.status !== "paid").map(p => p.date)).toEqual(["2027-01-17"]);
    subscriptionsActions.markPaid(id);
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-02-17");
  });

  test("a new price keeps the old one for earlier payments; a fix keeps no history", () => {
    const id = subscriptionsActions.add(draft("2027-01-10"));
    subscriptionsActions.update(id, { ...draft("2027-01-10"), priceMinor: 2500 }, "newPrice", "2027-01-05");
    expect(subscriptions$.byId[id]?.priceChanges.get()).toEqual([{ until: "2027-01-05", priceMinor: 2000 }]);
    subscriptionsActions.update(id, { ...draft("2027-01-10"), priceMinor: 2400 }, "fix", "2027-01-06");
    expect(subscriptions$.byId[id]?.priceChanges.get()).toHaveLength(1);
  });

  test("a trial kept after it ended counts its end date as the first paid payment", () => {
    const id = subscriptionsActions.add({ ...draft("2027-01-10"), trialEndDate: "2027-01-10" });
    subscriptionsActions.keep(id, "2027-01-12");
    expect(subscriptions$.byId[id]?.trialEndDate.get()).toBeNull();
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-02-10");
  });

  test("a trial kept before it ends keeps its first charge ahead", () => {
    const id = subscriptionsActions.add({ ...draft("2027-01-10"), trialEndDate: "2027-01-10" });
    subscriptionsActions.answerReminder(id, "kept", "2027-01-10", "2027-01-07");
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-01-10");
  });

  test("Paid on a later reminder also marks the earlier unpaid payments", () => {
    const id = subscriptionsActions.add(draft("2027-01-10"));
    subscriptionsActions.answerReminder(id, "paid", "2027-02-10", "2027-02-09");
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-03-10");
  });

  test("switching currency drops the price history, which was in the old currency", () => {
    const id = subscriptionsActions.add(draft("2027-01-10"));
    subscriptionsActions.update(id, { ...draft("2027-01-10"), priceMinor: 2500 }, "newPrice", "2027-01-05");
    subscriptionsActions.update(
      id,
      { ...draft("2027-01-10"), priceMinor: 2300, currency: "EUR" },
      "newPrice",
      "2027-01-06"
    );
    expect(subscriptions$.byId[id]?.priceChanges.get()).toEqual([]);
  });

  test("a v1 subscription gets the v2 fields, with its category found from its website", () => {
    const v1 = { ...draft("2027-01-10"), id: "x", anchorDay: 10, startDate: "2027-01-01", status: "active" as const };
    const {
      category: _c,
      reminderDays: _r,
      payment: _p,
      trialEndDate: _t,
      sharePercent: _s,
      shareWith: _w,
      ...bare
    } = v1;
    const migrated = migrateSubscriptions({ byId: { x: bare } });
    expect(migrated.byId.x).toMatchObject({ category: "ai", sharePercent: 100, trialEndDate: null, priceChanges: [] });
  });

  test("a reminder answered twice moves the payment only once", () => {
    const id = subscriptionsActions.add(draft("2027-01-10"));
    subscriptionsActions.answerReminder(id, "paid", "2027-01-10", "2027-01-09");
    subscriptionsActions.answerReminder(id, "paid", "2027-01-10", "2027-01-09");
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-02-10");
  });

  test("restoring a cancelled subscription brings it back with a future date", () => {
    const id = subscriptionsActions.add(draft("2026-08-10"));
    subscriptionsActions.cancel(id);
    subscriptionsActions.restore(id, "2026-12-24");
    expect(subscriptions$.byId[id]?.status.get()).toBe("active");
    expect(subscriptions$.byId[id]?.nextPaymentDate.get()).toBe("2027-01-10");
  });
});
