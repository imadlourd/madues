import { describe, expect, test } from "bun:test";

import { draftFromForm, formFromDraft } from "@/hooks/use-subscription-form";
import type { SubscriptionDraft } from "@/stores/subscriptions-store";

const base: SubscriptionDraft = {
  name: "",
  domain: null,
  priceMinor: 0,
  currency: "MAD",
  cycle: { unit: "month", every: 1 },
  nextPaymentDate: "2026-12-24",
  startDate: "2026-12-24",
  remind: true,
  reminderDays: null,
  note: "",
  category: "other",
  payment: null,
  trialEndDate: null,
  sharePercent: 100,
  shareWith: "",
};

describe("draftFromForm", () => {
  test("a form without a name, a price or a valid cycle produces nothing", () => {
    const form = formFromDraft(base);
    expect(draftFromForm(form, base)).toBeNull();
    expect(draftFromForm({ ...form, name: "Gym", price: "0" }, base)).toBeNull();
    expect(draftFromForm({ ...form, name: "Gym", price: "250", every: "0" }, base)).toBeNull();
  });

  test("a complete form trims the text and reads the price into hundredths", () => {
    const form = { ...formFromDraft(base), name: " Gym ", price: "249,50", every: "3", note: " " };
    expect(draftFromForm(form, base)).toEqual({
      ...base,
      name: "Gym",
      priceMinor: 24_950,
      cycle: { unit: "month", every: 3 },
    });
  });
});

describe("draftFromForm v2 fields", () => {
  test("a shared form needs a share from 1 to 99, and a trial carries its end date", () => {
    const form = { ...formFromDraft(base), name: "Spotify", price: "49", shared: true, sharePercent: "0" };
    expect(draftFromForm(form, base)).toBeNull();
    const ok = draftFromForm({ ...form, sharePercent: "50", trial: true, trialEndDate: "2027-01-10" }, base);
    expect([ok?.sharePercent, ok?.trialEndDate]).toEqual([50, "2027-01-10"]);
  });
});
