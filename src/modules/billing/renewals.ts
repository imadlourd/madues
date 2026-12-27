import { daysBetween } from "./dates";
import { reminderMoment, type ReminderSettings } from "./reminders";
import type { IsoDate, Subscription } from "./types";

export const RENEWAL_CHECK_DAYS: readonly number[] = [7, 3];

const DAYS_PER_WEEK = 7;

export interface PlannedRenewalCheck {
  subscriptionId: string;
  paymentDate: IsoDate;
  daysBefore: number;
  at: Date;
}

// why: the first payment of a new subscription is not a renewal; there is nothing to stop using yet.
const asksAbout = (sub: Subscription) =>
  sub.status === "active" &&
  sub.trialEndDate === null &&
  sub.startDate < sub.nextPaymentDate &&
  sub.renewalKeptFor !== sub.nextPaymentDate;

// why: a week before a weekly payment is the previous payment's day, so a short cycle only gets the later question.
const fitsCycle = (sub: Subscription, daysBefore: number) =>
  sub.cycle.unit !== "week" || daysBefore < sub.cycle.every * DAYS_PER_WEEK;

export const planRenewalChecks = (
  subs: readonly Subscription[],
  time: Pick<ReminderSettings, "hour" | "minute">,
  now: Date
): PlannedRenewalCheck[] =>
  subs.filter(asksAbout).flatMap(sub =>
    RENEWAL_CHECK_DAYS.flatMap(daysBefore => {
      const at = reminderMoment(sub.nextPaymentDate, daysBefore, time);
      if (at.getTime() <= now.getTime() || !fitsCycle(sub, daysBefore)) return [];
      return [{ subscriptionId: sub.id, paymentDate: sub.nextPaymentDate, daysBefore, at }];
    })
  );

export const daysUntilRenewal = (sub: Subscription, today: IsoDate) => {
  if (!asksAbout(sub)) return null;
  const days = daysBetween(today, sub.nextPaymentDate);
  const first = RENEWAL_CHECK_DAYS[0] ?? 0;
  return days >= 0 && days <= first ? days : null;
};
