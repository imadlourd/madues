import { describe, expect, test } from "bun:test";

import type { Subscription } from "@/modules/billing";
import { makeLocale } from "@/modules/i18n";
import { leftToPayProps, nextUpProps } from "@/modules/widgets/widget-data";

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
  sub({ id: "youtube", priceMinor: 6000, nextPaymentDate: "2027-02-04" }),
  sub({ id: "orange", priceMinor: 4900, nextPaymentDate: "2027-02-06" }),
  sub({ id: "gym", priceMinor: 30_000, nextPaymentDate: "2027-01-10" }),
  sub({ id: "claude", priceMinor: 25_920, nextPaymentDate: "2027-01-19", domain: "claude.ai" }),
  sub({ id: "spotify", priceMinor: 4999, nextPaymentDate: "2027-01-27" }),
];

const input = {
  subs,
  today: "2027-01-15",
  main: "MAD" as const,
  rates: { EUR: 10.8, USD: 9.3 },
  locale: makeLocale("en", "western"),
  logos: new Map([["claude.ai", "file:///widgets/logos/claude.ai.png"]]),
};

describe("next up widget", () => {
  test("puts a payment still waiting first, then the next upcoming ones", () => {
    const { items } = nextUpProps(input);
    expect(items.map(item => item.name)).toEqual(["gym", "claude", "spotify"]);
    expect(items[0]).toMatchObject({ when: "Due", due: true, amount: "300.00" });
    expect(items[1]).toMatchObject({ due: false, logo: "file:///widgets/logos/claude.ai.png" });
    expect(items[1]?.url).toBe("madues://subscription/claude");
  });

  test("looks into the next months when this month has nothing left", () => {
    const { items } = nextUpProps({ ...input, subs: subs.slice(0, 2) });
    expect(items.map(item => item.key)).toEqual(["youtube-2027-02-04", "orange-2027-02-06", "youtube-2027-03-04"]);
  });

  test("says how much is left this month", () => {
    expect(nextUpProps(input).summary).toBe("609.19 MAD left in January");
  });
});

describe("left to pay widget", () => {
  test("counts paid charges and the share of money already paid", () => {
    const props = leftToPayProps(input);
    expect(props).toMatchObject({ label: "Left in January", amount: "609.19", paidLine: "2 of 5 paid" });
    expect(props.paidShare).toBeCloseTo(10_900 / 71_819, 4);
  });

  test("shows an empty bar when nothing is due this month", () => {
    expect(leftToPayProps({ ...input, subs: [] }).paidShare).toBe(0);
  });
});
