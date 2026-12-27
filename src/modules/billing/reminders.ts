import { addDays, parseIso, stepDate } from "./dates";
import type { DueKind, IsoDate, Subscription } from "./types";

export interface ReminderSettings {
  days: number[];
  hour: number;
  minute: number;
}

export interface PlannedReminder {
  subscriptionId: string;
  paymentDate: IsoDate;
  kind: DueKind;
  daysBefore: number;
  at: Date;
}

export const MAX_REMINDERS = 3;
export const TRIAL_REMINDER_DAYS: readonly number[] = [3, 1];

const PAYMENTS_AHEAD = 3;
const MAX_STEPS = PAYMENTS_AHEAD * 20;
const MAX_TOTAL = 60;

const datesAhead = (sub: Subscription): { date: IsoDate; kind: PlannedReminder["kind"] }[] => {
  if (sub.trialEndDate !== null) return [{ date: sub.trialEndDate, kind: "trialEnd" }];
  return Array.from({ length: MAX_STEPS }, (_, step) => ({
    date: stepDate(sub.nextPaymentDate, sub.cycle, sub.anchorDay, step),
    kind: "payment" as const,
  }));
};

export const reminderDaysFor = (
  sub: Pick<Subscription, "reminderDays" | "trialEndDate">,
  settings: Pick<ReminderSettings, "days">
) => {
  if (sub.reminderDays !== null) return sub.reminderDays;
  return sub.trialEndDate === null ? settings.days : TRIAL_REMINDER_DAYS;
};

interface Moment {
  settings: ReminderSettings;
  now: Date;
}

export const reminderMoment = (date: IsoDate, daysBefore: number, time: Pick<ReminderSettings, "hour" | "minute">) => {
  const { year, month, day } = parseIso(addDays(date, -daysBefore));
  return new Date(year, month - 1, day, time.hour, time.minute);
};

const remindersOn = (
  sub: Subscription,
  payment: { date: IsoDate; kind: PlannedReminder["kind"] },
  days: readonly number[],
  { settings, now }: Moment
): PlannedReminder[] =>
  days.flatMap(daysBefore => {
    const at = reminderMoment(payment.date, daysBefore, settings);
    if (at.getTime() <= now.getTime()) return [];
    return [{ subscriptionId: sub.id, paymentDate: payment.date, kind: payment.kind, daysBefore, at }];
  });

const remindersFor = (sub: Subscription, settings: ReminderSettings, now: Date) => {
  const days = reminderDaysFor(sub, settings).slice(0, MAX_REMINDERS);
  const planned: PlannedReminder[] = [];
  let payments = 0;
  for (const payment of datesAhead(sub)) {
    if (payments >= PAYMENTS_AHEAD) break;
    const found = remindersOn(sub, payment, days, { settings, now });
    if (found.length > 0) payments++;
    planned.push(...found);
  }
  return planned;
};

// what: every reminder day of the next three payments, or of a trial's end, soonest first, never one already past.
export const planReminders = (
  subs: readonly Subscription[],
  settings: ReminderSettings,
  now: Date
): PlannedReminder[] =>
  subs
    .filter(sub => sub.status === "active" && sub.remind)
    .flatMap(sub => remindersFor(sub, settings, now))
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, MAX_TOTAL);
