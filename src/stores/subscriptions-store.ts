import { observable } from "@legendapp/state";

import { persist } from "@/lib/storage";
import {
  FULL_SHARE,
  daysInMonth,
  nextAfterPaid,
  nextOnOrAfter,
  parseIso,
  priceMoved,
  stepDate,
  type IsoDate,
  type Subscription,
} from "@/modules/billing";
import { findServiceByDomain } from "@/modules/services";

export type ReminderAction = "paid" | "kept" | "keep" | "cancel";

const MAX_CATCH_UP = 24;

export type SubscriptionDraft = Omit<Subscription, "id" | "anchorDay" | "status" | "priceChanges" | "renewalKeptFor">;

export type PriceEdit = "newPrice" | "fix";

interface SubscriptionsState {
  byId: Record<string, Subscription>;
}

const initialState = (): SubscriptionsState => ({ byId: {} });

export const subscriptions$ = observable<SubscriptionsState>(initialState());

type AddedField =
  | "reminderDays"
  | "category"
  | "payment"
  | "trialEndDate"
  | "sharePercent"
  | "shareWith"
  | "priceChanges"
  | "renewalKeptFor";

type StoredSubscription = Omit<Subscription, AddedField> & Partial<Pick<Subscription, AddedField>>;

const withDefaults = (stored: StoredSubscription): Subscription => ({
  ...stored,
  reminderDays: stored.reminderDays ?? null,
  category:
    stored.category ?? (stored.domain === null ? undefined : findServiceByDomain(stored.domain)?.category) ?? "other",
  payment: stored.payment ?? null,
  trialEndDate: stored.trialEndDate ?? null,
  sharePercent: stored.sharePercent ?? FULL_SHARE,
  shareWith: stored.shareWith ?? "",
  priceChanges: stored.priceChanges ?? [],
  renewalKeptFor: stored.renewalKeptFor ?? null,
});

export const migrateSubscriptions = (stored: { byId: Record<string, StoredSubscription> }): SubscriptionsState => ({
  byId: Object.fromEntries(Object.entries(stored.byId).map(([id, sub]) => [id, withDefaults(sub)])),
});

persist(subscriptions$, "subscriptions", migrateSubscriptions);

const ID_RADIX = 36;
const newId = () => `${Date.now().toString(ID_RADIX)}${Math.random().toString(ID_RADIX).slice(2, 8)}`;

const dayOf = (date: IsoDate) => parseIso(date).day;

const withTrialDate = (draft: SubscriptionDraft): SubscriptionDraft =>
  draft.trialEndDate === null ? draft : { ...draft, nextPaymentDate: draft.trialEndDate };

const earlier = (a: IsoDate, b: IsoDate) => (a < b ? a : b);

const anchorFits = (date: IsoDate, anchorDay: number) => {
  const { year, month, day } = parseIso(date);
  return day === anchorDay || (anchorDay > day && day === daysInMonth(year, month));
};

export const subscriptionsActions = {
  add: (draft: SubscriptionDraft) => {
    const id = newId();
    const dated = withTrialDate(draft);
    const startDate = earlier(dated.startDate, dated.nextPaymentDate);
    subscriptions$.byId.assign({
      [id]: {
        ...dated,
        id,
        anchorDay: dayOf(dated.nextPaymentDate),
        startDate,
        status: "active",
        priceChanges: [],
        renewalKeptFor: null,
      },
    });
    return id;
  },

  update: (id: string, draft: SubscriptionDraft, priceEdit: PriceEdit, today: IsoDate) => {
    const current = subscriptions$.byId.peek()[id];
    if (current === undefined) return;
    const dated = withTrialDate(draft);
    const fits = dated.cycle.unit !== "week" && anchorFits(dated.nextPaymentDate, current.anchorDay);
    const anchorDay = fits ? current.anchorDay : dayOf(dated.nextPaymentDate);
    const startDate = earlier(dated.startDate, dated.nextPaymentDate);
    // why: an old price in another currency would be read in the new one, so a currency switch keeps no history.
    const keepsOldPrice = priceEdit === "newPrice" && priceMoved(current, dated);
    const history = keepsOldPrice
      ? [...current.priceChanges, { until: today, priceMinor: current.priceMinor }]
      : current.priceChanges;
    const priceChanges = dated.currency === current.currency ? history : [];
    subscriptions$.byId.assign({ [id]: { ...current, ...dated, anchorDay, startDate, priceChanges } });
  },

  keep: (id: string, today: IsoDate) => {
    const current = subscriptions$.byId.peek()[id];
    if (current?.trialEndDate == null) return;
    const end = current.trialEndDate;
    const startDate = end < current.startDate ? end : current.startDate;
    // why: kept before its end, the first charge is still ahead; kept after, that charge has already happened.
    const nextPaymentDate = end >= today ? end : stepDate(end, current.cycle, current.anchorDay, 1);
    subscriptions$.byId[id]?.assign({ trialEndDate: null, nextPaymentDate, startDate });
  },

  markPaid: (id: string) => {
    const current = subscriptions$.byId.peek()[id];
    if (current === undefined) return;
    const next = nextAfterPaid(current);
    // why: a weekly payment moves through the month, so its day follows the date.
    const anchorDay = current.cycle.unit === "week" ? dayOf(next) : current.anchorDay;
    subscriptions$.byId[id]?.assign({ nextPaymentDate: next, anchorDay });
  },

  answerReminder: (id: string, action: ReminderAction, paymentDate: IsoDate, today: IsoDate) => {
    const current = subscriptions$.byId.peek()[id];
    if (current === undefined || current.status !== "active") return;
    if (action === "kept" && current.trialEndDate === paymentDate) subscriptionsActions.keep(id, today);
    if (action === "keep") subscriptionsActions.keepRenewal(id, paymentDate);
    if (action === "paid" && current.trialEndDate === null) subscriptionsActions.markPaidUpTo(id, paymentDate);
  },

  markPaidUpTo: (id: string, paymentDate: IsoDate) => {
    // why: paying a later payment means the earlier ones were paid too; a repeated answer finds nothing left to move.
    for (let step = 0; step < MAX_CATCH_UP; step++) {
      const next = subscriptions$.byId.peek()[id]?.nextPaymentDate;
      if (next === undefined || next > paymentDate) return;
      subscriptionsActions.markPaid(id);
    }
  },

  keepRenewal: (id: string, paymentDate: IsoDate) => {
    const current = subscriptions$.byId.peek()[id];
    if (current?.nextPaymentDate === paymentDate) subscriptions$.byId[id]?.renewalKeptFor.set(paymentDate);
  },

  cancel: (id: string) => {
    subscriptions$.byId[id]?.status.set("cancelled");
  },

  restore: (id: string, today: IsoDate) => {
    const current = subscriptions$.byId.peek()[id];
    if (current === undefined) return;
    // why: a trial whose end has passed comes back as a paying subscription, not as an expired trial.
    const trialEndDate = current.trialEndDate !== null && current.trialEndDate >= today ? current.trialEndDate : null;
    const nextPaymentDate = trialEndDate ?? nextOnOrAfter({ ...current, trialEndDate: null }, today);
    subscriptions$.byId[id]?.assign({ status: "active", trialEndDate, nextPaymentDate });
  },

  replaceAll: (byId: Record<string, StoredSubscription>) => {
    subscriptions$.set(migrateSubscriptions({ byId }));
  },

  remove: (id: string) => {
    subscriptions$.byId[id]?.delete();
  },

  reset: () => {
    subscriptions$.set(initialState());
  },
};
