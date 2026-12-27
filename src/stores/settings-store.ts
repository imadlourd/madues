// what: Legend State mutates its initial object, so reset needs a fresh object.
import { observable } from "@legendapp/state";

import { persist } from "@/lib/storage";
import {
  CURRENCIES,
  MAX_REMINDERS,
  type Currency,
  type IsoDate,
  type Rates,
  type ReminderSettings,
} from "@/modules/billing";
import type { DigitStyle, Language } from "@/modules/i18n";
import { isRecord } from "@/utils/is-record";

export type ThemeMode = "system" | "light" | "dark";

export interface AutoBackupState {
  folder: string | null;
  lastOn: IsoDate | null;
  failed: boolean;
}

export interface SettingsState {
  themeMode: ThemeMode;
  onboardingDone: boolean;
  language: Language;
  digits: DigitStyle;
  mainCurrency: Currency;
  rates: Rates;
  autoRates: boolean;
  ratesUpdatedOn: IsoDate | null;
  budgetMinor: number | null;
  renewalCheck: boolean;
  toFinish: string[];
  autoBackup: AutoBackupState;
  reminder: ReminderSettings;
}

const initialState = (): SettingsState => ({
  themeMode: "system",
  onboardingDone: false,
  language: "en",
  digits: "western",
  mainCurrency: "MAD",
  rates: { EUR: 10.8, USD: 9.3 },
  autoRates: true,
  ratesUpdatedOn: null,
  budgetMinor: null,
  renewalCheck: false,
  toFinish: [],
  autoBackup: { folder: null, lastOn: null, failed: false },
  reminder: { days: [1], hour: 9, minute: 0 },
});

export const settings$ = observable<SettingsState>(initialState());

// why: settings saved by an older version miss the fields added since, and v1 kept one "days before" number.
export const migrateSettings = (stored: SettingsState): SettingsState => {
  const withDefaults = { ...initialState(), ...stored };
  const reminder = stored.reminder as Partial<ReminderSettings> & { daysBefore?: number };
  if (Array.isArray(reminder.days)) return withDefaults;
  const { daysBefore, ...rest } = reminder;
  return { ...withDefaults, reminder: { ...initialState().reminder, ...rest, days: [daysBefore ?? 1] } };
};

persist(settings$, "settings", migrateSettings);

const oneOf = <T extends string>(value: unknown, options: readonly T[]): T | undefined =>
  options.find(option => option === value);

const positive = (value: unknown) => (typeof value === "number" && value > 0 ? value : undefined);

const below = (value: unknown, max: number) => {
  const whole = typeof value === "number" && Number.isInteger(value);
  return whole && value >= 0 && value < max ? value : undefined;
};

const MINUTES = 60;
const HOURS = 24;

const ratesFrom = (raw: unknown, base: Rates): Rates | undefined =>
  isRecord(raw) ? { EUR: positive(raw.EUR) ?? base.EUR, USD: positive(raw.USD) ?? base.USD } : undefined;

const reminderFrom = (raw: unknown, base: ReminderSettings): ReminderSettings | undefined => {
  if (!isRecord(raw)) return undefined;
  const days = Array.isArray(raw.days) ? raw.days.filter(day => typeof day === "number") : [];
  return {
    days: days.length > 0 ? cleanReminderDays(days) : base.days,
    hour: below(raw.hour, HOURS) ?? base.hour,
    minute: below(raw.minute, MINUTES) ?? base.minute,
  };
};

// what: takes only the settings fields a backup holds in a valid form; anything else keeps today's value.
export const settingsFromBackup = (raw: Record<string, unknown>): Partial<SettingsState> => {
  const base = initialState();
  const picked: Partial<SettingsState> = {};
  const language = oneOf(raw.language, ["en", "fr", "ar"] as const);
  const digits = oneOf(raw.digits, ["western", "eastern"] as const);
  const mainCurrency = oneOf(raw.mainCurrency, CURRENCIES);
  const themeMode = oneOf(raw.themeMode, ["system", "light", "dark"] as const);
  const rates = ratesFrom(raw.rates, base.rates);
  const reminder = reminderFrom(raw.reminder, base.reminder);
  if (language) picked.language = language;
  if (digits) picked.digits = digits;
  if (mainCurrency) picked.mainCurrency = mainCurrency;
  if (themeMode) picked.themeMode = themeMode;
  if (rates) picked.rates = rates;
  if (reminder) picked.reminder = reminder;
  const budget = positive(raw.budgetMinor);
  if (budget !== undefined) picked.budgetMinor = Math.round(budget);
  return picked;
};

export const followsSystemTheme$ = observable(() => settings$.themeMode.get() === "system");

export const MAX_REMINDER_DAYS = 7;

const cleanReminderDays = (days: readonly number[]) =>
  [...new Set(days.map(day => Math.min(MAX_REMINDER_DAYS, Math.max(0, Math.round(day)))))]
    .sort((a, b) => b - a)
    .slice(0, MAX_REMINDERS);

export const settingsActions = {
  setThemeMode: (mode: ThemeMode) => {
    settings$.themeMode.set(mode);
  },

  setLanguage: (language: Language) => {
    settings$.language.set(language);
  },

  setDigits: (digits: DigitStyle) => {
    settings$.digits.set(digits);
  },

  setMainCurrency: (currency: Currency) => {
    settings$.mainCurrency.set(currency);
  },

  setRate: (currency: keyof Rates, madPerUnit: number) => {
    settings$.assign({ autoRates: false, ratesUpdatedOn: null });
    settings$.rates[currency].set(madPerUnit);
  },

  setAutoRates: (on: boolean) => {
    settings$.autoRates.set(on);
  },

  applyLatestRates: (latest: { date: IsoDate; madPerUnit: Rates }) => {
    if (!settings$.autoRates.peek()) return;
    settings$.assign({ rates: latest.madPerUnit, ratesUpdatedOn: latest.date });
  },

  setBudget: (budgetMinor: number | null) => {
    settings$.budgetMinor.set(budgetMinor !== null && budgetMinor > 0 ? budgetMinor : null);
  },

  setToFinish: (serviceIds: readonly string[]) => {
    settings$.toFinish.set([...new Set(serviceIds)]);
  },

  removeToFinish: (serviceId: string) => {
    settings$.toFinish.set(settings$.toFinish.peek().filter(id => id !== serviceId));
  },

  setBackupFolder: (folder: string | null) => {
    settings$.autoBackup.set({ folder, lastOn: null, failed: false });
  },

  backupWritten: (today: IsoDate) => {
    settings$.autoBackup.assign({ lastOn: today, failed: false });
  },

  backupFailed: () => {
    settings$.autoBackup.failed.set(true);
  },

  setReminderDays: (days: readonly number[]) => {
    settings$.reminder.days.set(cleanReminderDays(days));
  },

  setReminderTime: (hour: number, minute: number) => {
    settings$.reminder.assign({ hour, minute });
  },

  finishOnboarding: () => {
    settings$.onboardingDone.set(true);
  },

  replaceFrom: (imported: Partial<SettingsState>) => {
    // why: the backup folder belongs to this phone, so restoring a backup keeps it.
    settings$.set({ ...initialState(), ...imported, autoBackup: settings$.autoBackup.peek(), onboardingDone: true });
  },

  reset: () => {
    settings$.set(initialState());
  },
};
