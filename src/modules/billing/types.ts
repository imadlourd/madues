export type Currency = "MAD" | "EUR" | "USD";

export const CURRENCIES: readonly Currency[] = ["MAD", "EUR", "USD"];

export type Category =
  | "streaming"
  | "music"
  | "phone"
  | "cloud"
  | "ai"
  | "gaming"
  | "software"
  | "reading"
  | "fitness"
  | "other";

export const CATEGORIES: readonly Category[] = [
  "streaming",
  "music",
  "phone",
  "cloud",
  "ai",
  "gaming",
  "software",
  "reading",
  "fitness",
  "other",
];

export type CycleUnit = "week" | "month" | "year";

export interface Cycle {
  unit: CycleUnit;
  every: number;
}

export type IsoDate = string;

export interface Rates {
  EUR: number;
  USD: number;
}

export interface Subscription {
  id: string;
  name: string;
  domain: string | null;
  priceMinor: number;
  currency: Currency;
  cycle: Cycle;
  nextPaymentDate: IsoDate;
  anchorDay: number;
  startDate: IsoDate;
  remind: boolean;
  reminderDays: number[] | null;
  note: string;
  status: "active" | "cancelled";
  category: Category;
  payment: PaymentMethod | null;
  trialEndDate: IsoDate | null;
  sharePercent: number;
  shareWith: string;
  priceChanges: PriceChange[];
  renewalKeptFor: IsoDate | null;
}

export type PaymentMethodKind =
  | "googlePlay"
  | "googleWallet"
  | "paypal"
  | "apple"
  | "card"
  | "bank"
  | "cash"
  | "phoneBill"
  | "other";

export const PAYMENT_METHOD_KINDS: readonly PaymentMethodKind[] = [
  "googlePlay",
  "googleWallet",
  "paypal",
  "apple",
  "card",
  "bank",
  "cash",
  "phoneBill",
  "other",
];

export interface PaymentMethod {
  kind: PaymentMethodKind;
  detail: string;
}

export interface PriceChange {
  until: IsoDate;
  priceMinor: number;
}

export type PaymentStatus = "paid" | "due" | "upcoming";

export type DueKind = "payment" | "trialEnd";

export interface Payment {
  subscriptionId: string;
  date: IsoDate;
  status: PaymentStatus;
  kind: DueKind;
  amountMinor: number;
}
