import {
  addMonths,
  convert,
  duePayments,
  monthOf,
  monthPayments,
  monthTotal,
  type Currency,
  type IsoDate,
  type Payment,
  type Rates,
  type Subscription,
} from "@/modules/billing";
import type { Locale } from "@/modules/i18n";
import { initialOf, letterColour } from "@/modules/services";

export interface NextUpItem {
  key: string;
  url: string;
  name: string;
  letter: string;
  colour: string;
  logo: string;
  when: string;
  amount: string;
  due: boolean;
}

export interface NextUpProps {
  title: string;
  summary: string;
  empty: string;
  items: NextUpItem[];
}

export interface LeftToPayProps {
  label: string;
  amount: string;
  currency: string;
  paidShare: number;
  paidLine: string;
}

export interface WidgetInput {
  subs: readonly Subscription[];
  today: IsoDate;
  main: Currency;
  rates: Rates;
  locale: Locale;
  logos: ReadonlyMap<string, string>;
}

const NEXT_UP_COUNT = 3;
const MONTHS_AHEAD = 3;

const nextPayments = (subs: readonly Subscription[], today: IsoDate): Payment[] => {
  const month = monthOf(today);
  const ahead = Array.from({ length: MONTHS_AHEAD }, (_, offset) =>
    monthPayments(subs, addMonths(month, offset), today).filter(payment => payment.status === "upcoming")
  ).flat();
  return [...duePayments(subs, today), ...ahead].slice(0, NEXT_UP_COUNT);
};

const leftThisMonth = ({ subs, today, main, rates, locale }: WidgetInput) => {
  const total = monthTotal(subs, monthOf(today), today, { main, rates });
  return locale.money(total.amountMinor, main);
};

export const nextUpProps = (input: WidgetInput): NextUpProps => {
  const { subs, today, main, rates, locale, logos } = input;
  const byId = new Map(subs.map(sub => [sub.id, sub]));
  const items = nextPayments(subs, today).flatMap((payment): NextUpItem[] => {
    const sub = byId.get(payment.subscriptionId);
    if (sub === undefined) return [];
    return [
      {
        key: `${sub.id}-${payment.date}`,
        url: `madues://subscription/${sub.id}`,
        name: sub.name,
        letter: initialOf(sub.name),
        colour: letterColour(sub.name),
        logo: sub.domain === null ? "" : (logos.get(sub.domain) ?? ""),
        when: payment.status === "due" ? locale.s.widget.due : locale.shortDate(payment.date),
        amount: locale.amount(convert(payment.amountMinor, sub.currency, main, rates)),
        due: payment.status === "due",
      },
    ];
  });
  const month = locale.monthName(monthOf(today).month);
  return {
    title: locale.s.widget.nextUp,
    summary: locale.s.widget.leftSummary(leftThisMonth(input), month),
    empty: locale.s.widget.nothingSoon,
    items,
  };
};

export const leftToPayProps = (input: WidgetInput): LeftToPayProps => {
  const { subs, today, main, rates, locale } = input;
  const month = monthOf(today);
  const left = monthTotal(subs, month, today, { main, rates });
  const charges = monthPayments(subs, month, today).filter(payment => payment.kind === "payment");
  const paid = charges.filter(payment => payment.status === "paid");
  const byId = new Map(subs.map(sub => [sub.id, sub]));
  const inMain = (payment: Payment) => {
    const sub = byId.get(payment.subscriptionId);
    return sub === undefined ? 0 : convert(payment.amountMinor, sub.currency, main, rates);
  };
  const all = charges.reduce((sum, payment) => sum + inMain(payment), 0);
  const done = paid.reduce((sum, payment) => sum + inMain(payment), 0);
  return {
    label: locale.s.widget.leftIn(locale.monthName(month.month)),
    amount: locale.amount(left.amountMinor),
    currency: locale.currency(main),
    paidShare: all === 0 ? 0 : done / all,
    paidLine: locale.s.widget.paidOf(locale.num(paid.length), locale.num(charges.length)),
  };
};
