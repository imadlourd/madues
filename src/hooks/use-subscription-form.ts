import type { Observable } from "@legendapp/state";
import { createContext, use } from "react";

import {
  FULL_SHARE,
  minorToInput,
  parseMinor,
  type Category,
  type Currency,
  type CycleUnit,
  type IsoDate,
  type PaymentMethodKind,
} from "@/modules/billing";
import type { SubscriptionDraft } from "@/stores/subscriptions-store";

export interface SubscriptionFormState {
  name: string;
  price: string;
  currency: Currency;
  every: string;
  unit: CycleUnit;
  nextPaymentDate: IsoDate;
  startDate: IsoDate;
  remind: boolean;
  reminderDays: number[] | null;
  note: string;
  category: Category;
  paymentKind: PaymentMethodKind | null;
  paymentDetail: string;
  trial: boolean;
  trialEndDate: IsoDate;
  shared: boolean;
  sharePercent: string;
  shareWith: string;
}

const MAX_EVERY = 99;
const HALF = 50;

export const formFromDraft = (draft: SubscriptionDraft): SubscriptionFormState => ({
  name: draft.name,
  price: draft.priceMinor > 0 ? minorToInput(draft.priceMinor) : "",
  currency: draft.currency,
  every: String(draft.cycle.every),
  unit: draft.cycle.unit,
  nextPaymentDate: draft.nextPaymentDate,
  startDate: draft.startDate,
  remind: draft.remind,
  reminderDays: draft.reminderDays,
  note: draft.note,
  category: draft.category,
  paymentKind: draft.payment?.kind ?? null,
  paymentDetail: draft.payment?.detail ?? "",
  trial: draft.trialEndDate !== null,
  trialEndDate: draft.nextPaymentDate,
  shared: draft.sharePercent < FULL_SHARE,
  sharePercent: String(draft.sharePercent < FULL_SHARE ? draft.sharePercent : HALF),
  shareWith: draft.shareWith,
});

const parseShare = (text: string) => {
  const value = Number(text);
  return Number.isInteger(value) && value >= 1 && value < FULL_SHARE ? value : null;
};

export const parseEvery = (text: string) => {
  const value = Number(text);
  return Number.isInteger(value) && value >= 1 && value <= MAX_EVERY ? value : null;
};

export const draftFromForm = (form: SubscriptionFormState, base: SubscriptionDraft): SubscriptionDraft | null => {
  const priceMinor = parseMinor(form.price);
  const every = parseEvery(form.every);
  const name = form.name.trim();
  const share = form.shared ? parseShare(form.sharePercent) : FULL_SHARE;
  if (priceMinor === null || every === null || share === null) return null;
  if (name === "" || priceMinor <= 0) return null;
  return {
    ...base,
    name,
    priceMinor,
    currency: form.currency,
    cycle: { unit: form.unit, every },
    nextPaymentDate: form.nextPaymentDate,
    startDate: form.startDate,
    remind: form.remind,
    reminderDays: form.reminderDays,
    note: form.note.trim(),
    category: form.category,
    payment: form.paymentKind === null ? null : { kind: form.paymentKind, detail: form.paymentDetail.trim() },
    trialEndDate: form.trial ? form.trialEndDate : null,
    sharePercent: share,
    shareWith: form.shared ? form.shareWith.trim() : "",
  };
};

interface SubscriptionFormContextValue {
  form$: Observable<SubscriptionFormState>;
  base: SubscriptionDraft;
  onSave: (draft: SubscriptionDraft) => void;
}

export const SubscriptionFormContext = createContext<SubscriptionFormContextValue | null>(null);

export const useSubscriptionForm = () => {
  const value = use(SubscriptionFormContext);
  if (value === null) throw new Error("Subscription form fields must render inside SubscriptionForm");
  return value;
};
