import { useValue } from "@legendapp/state/react";

import { useLocale } from "@/hooks/use-locale";
import { useRates } from "@/hooks/use-store-values";
import { useToday } from "@/hooks/use-today";
import { FULL_SHARE, convert, priceAt, recentRise, type IsoDate, type Subscription } from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";

export const usePaymentText = () => {
  const locale = useLocale();
  const main = useValue(settings$.mainCurrency);
  const rates = useRates();
  const today = useToday();

  return (sub: Subscription, date: IsoDate, amountMinor: number) => {
    const inMain = (minor: number) => locale.money(convert(minor, sub.currency, main, rates), main);
    const rise = recentRise(sub, today);
    return {
      amount: inMain(amountMinor),
      shareNote: sub.sharePercent < FULL_SHARE ? locale.s.extra.yourShare(inMain(priceAt(sub, date))) : null,
      rise: rise === null ? null : locale.percentChange(rise),
    };
  };
};
