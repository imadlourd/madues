import {
  CATEGORIES,
  CURRENCIES,
  FULL_SHARE,
  PAYMENT_METHOD_KINDS,
  type Currency,
  type Subscription,
} from "@/modules/billing";
import { isRecord } from "@/utils/is-record";

const APP = "maDues";
const VERSION = 2;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const UNITS = new Set(["week", "month", "year"]);

export interface BackupContents<TSettings> {
  settings: TSettings;
  subscriptions: Record<string, Subscription>;
}

export const writeBackup = <TSettings>(contents: BackupContents<TSettings>, now: Date) =>
  JSON.stringify({ app: APP, version: VERSION, exportedAt: now.toISOString(), ...contents }, null, 2);

const isCurrency = (value: unknown): value is Currency => CURRENCIES.some(currency => currency === value);

const isDate = (value: unknown): value is string => typeof value === "string" && ISO_DATE.test(value);

const isCycle = (value: unknown) =>
  isRecord(value) && typeof value.unit === "string" && UNITS.has(value.unit) && typeof value.every === "number";

const optionalDate = (value: unknown) => value === undefined || value === null || isDate(value);

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

const isPriceChange = (value: unknown) => isRecord(value) && isDate(value.until) && isNumber(value.priceMinor);

const isPayment = (value: unknown) =>
  isRecord(value) && PAYMENT_METHOD_KINDS.some(kind => kind === value.kind) && typeof value.detail === "string";

// what: the fields v2 added may be missing from an older backup, but when present they must be well formed.
const hasValidExtras = (value: Record<string, unknown>) => {
  const share =
    value.sharePercent === undefined ||
    (isNumber(value.sharePercent) && value.sharePercent > 0 && value.sharePercent <= FULL_SHARE);
  const history =
    value.priceChanges === undefined || (Array.isArray(value.priceChanges) && value.priceChanges.every(isPriceChange));
  const trial = optionalDate(value.trialEndDate) && optionalDate(value.renewalKeptFor);
  const days =
    value.reminderDays === undefined ||
    value.reminderDays === null ||
    (Array.isArray(value.reminderDays) && value.reminderDays.every(isNumber));
  const payment = value.payment === undefined || value.payment === null || isPayment(value.payment);
  const category = value.category === undefined || CATEGORIES.some(item => item === value.category);
  return share && history && trial && days && payment && category;
};

const hasValidCore = (value: Record<string, unknown>) => {
  const named = typeof value.id === "string" && typeof value.name === "string";
  const priced = isNumber(value.priceMinor) && isCurrency(value.currency);
  const dated = isDate(value.nextPaymentDate) && isDate(value.startDate) && isNumber(value.anchorDay);
  const flags = typeof value.remind === "boolean" && (value.status === "active" || value.status === "cancelled");
  return named && priced && dated && flags && isCycle(value.cycle);
};

const isSubscription = (value: unknown): value is Subscription =>
  isRecord(value) && hasValidCore(value) && hasValidExtras(value);

// what: every entry must be a whole subscription stored under its own id, or answers and edits would miss it.
const isSubscriptionMap = (value: unknown): value is Record<string, Subscription> =>
  isRecord(value) && Object.entries(value).every(([key, sub]) => isSubscription(sub) && sub.id === key);

const isOurs = (value: unknown): value is Record<string, unknown> =>
  isRecord(value) && value.app === APP && typeof value.version === "number" && value.version <= VERSION;

export type ReadBackup = { ok: true; contents: BackupContents<Record<string, unknown>> } | { ok: false };

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const readBackup = (text: string): ReadBackup => {
  const parsed = parse(text);
  if (!isOurs(parsed)) return { ok: false };
  const { settings, subscriptions } = parsed;
  if (!isRecord(settings) || !isSubscriptionMap(subscriptions)) return { ok: false };
  return { ok: true, contents: { settings, subscriptions } };
};

export const backupFileName = (today: string) => `${APP}-backup-${today}.json`;
