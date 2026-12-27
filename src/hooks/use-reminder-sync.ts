import { observable } from "@legendapp/state";
import { useObserve } from "@legendapp/state/react";
import { useEffect } from "react";
import { AppState } from "react-native";

import { askToCancel } from "@/lib/ask-to-cancel";
import {
  listenToReminderAnswers,
  replaceReminders,
  type ReminderAnswer,
  type ReminderNotice,
} from "@/lib/notifications";
import {
  convert,
  localToday,
  paymentAmount,
  planReminders,
  planRenewalChecks,
  type IsoDate,
  type PlannedReminder,
  type Rates,
  type Currency,
  type Subscription,
} from "@/modules/billing";
import { makeLocale, type Locale } from "@/modules/i18n";
import { settings$ } from "@/stores/settings-store";
import { subscriptions$, subscriptionsActions } from "@/stores/subscriptions-store";

const SETTLE_MS = 800;

const foregrounds$ = observable(0);

const bodyOf = (planned: PlannedReminder, sub: Subscription, locale: Locale, amount: string) =>
  planned.kind === "trialEnd"
    ? locale.s.extra.trialReminder(sub.name, locale.shortDate(planned.paymentDate), amount)
    : locale.s.reminder(sub.name, amount, planned.daysBefore, locale.num(planned.daysBefore));

interface NoticeContext {
  byId: Map<string, Subscription>;
  locale: Locale;
  main: Currency;
  rates: Rates;
}

const amountText = (sub: Subscription, date: IsoDate, { locale, main, rates }: NoticeContext) =>
  locale.money(convert(paymentAmount(sub, date), sub.currency, main, rates), main);

const paymentNotices = (planned: readonly PlannedReminder[], context: NoticeContext): ReminderNotice[] =>
  planned.flatMap(reminder => {
    const sub = context.byId.get(reminder.subscriptionId);
    if (sub === undefined) return [];
    const body = bodyOf(reminder, sub, context.locale, amountText(sub, reminder.paymentDate, context));
    return [{ body, at: reminder.at, subscriptionId: sub.id, paymentDate: reminder.paymentDate, kind: reminder.kind }];
  });

const renewalNotices = (subs: readonly Subscription[], now: Date, context: NoticeContext): ReminderNotice[] =>
  planRenewalChecks(subs, settings$.reminder.get(), now).flatMap(check => {
    const sub = context.byId.get(check.subscriptionId);
    if (sub === undefined) return [];
    const date = context.locale.shortDate(check.paymentDate);
    const body = context.locale.s.renewal.question(sub.name, date, amountText(sub, check.paymentDate, context));
    return [{ body, at: check.at, subscriptionId: sub.id, paymentDate: check.paymentDate, kind: "renewal" as const }];
  });

const currentLocale = () => makeLocale(settings$.language.peek(), settings$.digits.peek());

const answer = ({ action, subscriptionId, paymentDate }: ReminderAnswer) => {
  subscriptionsActions.answerReminder(subscriptionId, action, paymentDate, localToday(new Date()));
  const sub = subscriptions$.byId.peek()[subscriptionId];
  // why: a dialog works even while the app is still starting from the notification, unlike a screen change.
  if (action === "cancel" && sub !== undefined) askToCancel(sub, currentLocale());
};

export const useReminderSync = () => {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") foregrounds$.set(count => count + 1);
    });
    const stopAnswers = listenToReminderAnswers(answer);
    return () => {
      subscription.remove();
      stopAnswers();
    };
  }, []);

  useObserve(event => {
    foregrounds$.get();
    const subs = Object.values(subscriptions$.byId.get());
    if (!settings$.onboardingDone.get()) return;
    const locale = makeLocale(settings$.language.get(), settings$.digits.get());
    const context = {
      byId: new Map(subs.map(sub => [sub.id, sub])),
      locale,
      main: settings$.mainCurrency.get(),
      rates: settings$.rates.get(),
    };
    const now = new Date();
    const notices = [
      ...paymentNotices(planReminders(subs, settings$.reminder.get(), now), context),
      ...(settings$.renewalCheck.get() ? renewalNotices(subs, now, context) : []),
    ];
    const labels = {
      paid: locale.s.extra.actionPaid,
      kept: locale.s.extra.actionKept,
      open: locale.s.extra.actionOpen,
      keep: locale.s.renewal.keep,
      cancel: locale.s.renewal.cancel,
    };

    // why: typing a price or stepping the days changes this many times a second; schedule once it settles.
    const timer = setTimeout(() => {
      void replaceReminders("maDues", locale.s.settings.reminders, labels, notices);
    }, SETTLE_MS);
    event.onCleanup = () => {
      clearTimeout(timer);
    };
  });
};
