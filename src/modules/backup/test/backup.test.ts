import { describe, expect, test } from "bun:test";

import { readBackup, writeBackup } from "@/modules/backup";
import type { Subscription } from "@/modules/billing";

const spotify: Subscription = {
  id: "s",
  name: "Spotify",
  domain: "spotify.com",
  priceMinor: 4900,
  currency: "MAD",
  cycle: { unit: "month", every: 1 },
  nextPaymentDate: "2027-01-22",
  anchorDay: 22,
  startDate: "2026-12-01",
  remind: true,
  reminderDays: null,
  note: "",
  status: "active",
  category: "music",
  payment: { kind: "googlePlay", detail: "" },
  trialEndDate: null,
  sharePercent: 50,
  shareWith: "",
  priceChanges: [],
  renewalKeptFor: null,
};

describe("backup", () => {
  test("what is written reads back the same", () => {
    const text = writeBackup({ settings: { language: "ar" }, subscriptions: { s: spotify } }, new Date(2026, 11, 25));
    expect(readBackup(text)).toEqual({
      ok: true,
      contents: { settings: { language: "ar" }, subscriptions: { s: spotify } },
    });
  });

  test("a file that is not a maDues backup is refused", () => {
    expect(readBackup("not json").ok).toBe(false);
    expect(readBackup(JSON.stringify({ app: "Other", version: 1, settings: {}, subscriptions: {} })).ok).toBe(false);
  });

  test("a backup from a newer version, or with a broken subscription, is refused", () => {
    const newer = writeBackup({ settings: {}, subscriptions: {} }, new Date()).replace('"version": 2', '"version": 9');
    expect(readBackup(newer).ok).toBe(false);
    const broken = writeBackup(
      { settings: {}, subscriptions: { s: { ...spotify, currency: "GBP" } as unknown as Subscription } },
      new Date()
    );
    expect(readBackup(broken).ok).toBe(false);
  });
});
