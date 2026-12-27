import { beforeEach, describe, expect, test } from "bun:test";

import {
  followsSystemTheme$,
  migrateSettings,
  settings$,
  settingsActions,
  settingsFromBackup,
} from "@/stores/settings-store";

beforeEach(() => {
  settingsActions.reset();
});

describe("settingsActions", () => {
  test("reminder days are kept between 0 and 7, without repeats, latest first, at most three", () => {
    settingsActions.setReminderDays([1, 12, 1, -2, 3]);
    expect(settings$.reminder.days.get()).toEqual([7, 3, 1]);
  });

  test("the To finish list keeps each service once and drops one when it is finished", () => {
    settingsActions.setToFinish(["netflix", "spotify", "netflix", "inwi"]);
    expect(settings$.toFinish.get()).toEqual(["netflix", "spotify", "inwi"]);
    settingsActions.removeToFinish("spotify");
    expect(settings$.toFinish.get()).toEqual(["netflix", "inwi"]);
  });

  test("automatic backup: a new folder starts fresh, a success clears a failure, an import keeps the folder", () => {
    settingsActions.setBackupFolder("content://folder");
    settingsActions.backupFailed();
    expect(settings$.autoBackup.get()).toEqual({ folder: "content://folder", lastOn: null, failed: true });
    settingsActions.backupWritten("2026-12-26");
    expect(settings$.autoBackup.get()).toEqual({ folder: "content://folder", lastOn: "2026-12-26", failed: false });
    settingsActions.replaceFrom({ language: "fr" });
    expect(settings$.autoBackup.folder.get()).toBe("content://folder");
  });

  test("a budget of zero or less means no budget", () => {
    settingsActions.setBudget(60_000);
    expect(settings$.budgetMinor.get()).toBe(60_000);
    settingsActions.setBudget(0);
    expect(settings$.budgetMinor.get()).toBeNull();
  });

  test("typing a rate turns automatic rates off, and later downloads leave it alone", () => {
    settingsActions.applyLatestRates({ date: "2026-12-26", madPerUnit: { EUR: 11.03, USD: 10.29 } });
    expect(settings$.rates.get()).toEqual({ EUR: 11.03, USD: 10.29 });
    expect(settings$.ratesUpdatedOn.get()).toBe("2026-12-26");

    settingsActions.setRate("EUR", 10.5);
    expect(settings$.autoRates.get()).toBe(false);
    expect(settings$.ratesUpdatedOn.get()).toBeNull();
    settingsActions.applyLatestRates({ date: "2026-12-27", madPerUnit: { EUR: 11.1, USD: 10.3 } });
    expect(settings$.rates.EUR.get()).toBe(10.5);
  });
});

describe("followsSystemTheme$", () => {
  test("is true only while the mode is system", () => {
    expect(followsSystemTheme$.get()).toBe(true);

    settingsActions.setThemeMode("dark");
    expect(followsSystemTheme$.get()).toBe(false);

    settingsActions.setThemeMode("system");
    expect(followsSystemTheme$.get()).toBe(true);
  });
});

describe("migrateSettings", () => {
  test("a v1 single reminder day becomes a list of one, keeping the time", () => {
    const v1 = { ...settings$.peek(), reminder: { daysBefore: 2, hour: 8, minute: 30 } } as unknown as Parameters<
      typeof migrateSettings
    >[0];
    expect(migrateSettings(v1).reminder).toEqual({ days: [2], hour: 8, minute: 30 });
  });

  test("settings saved before automatic rates existed get them switched on", () => {
    const { autoRates: _auto, ratesUpdatedOn: _date, ...older } = settings$.peek();
    const migrated = migrateSettings(older as Parameters<typeof migrateSettings>[0]);
    expect(migrated.autoRates).toBe(true);
    expect(migrated.ratesUpdatedOn).toBeNull();
  });
});

describe("settingsFromBackup", () => {
  test("keeps valid fields and drops broken ones", () => {
    const picked = settingsFromBackup({
      language: "ar",
      mainCurrency: "GBP",
      rates: { EUR: -1, USD: 9.5 },
      reminder: { days: [7, 1], hour: 25, minute: 0 },
    });
    expect(picked).toEqual({
      language: "ar",
      rates: { EUR: 10.8, USD: 9.5 },
      reminder: { days: [7, 1], hour: 9, minute: 0 },
    });
  });
});
