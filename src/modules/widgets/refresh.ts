import { localToday } from "@/modules/billing";
import { makeLocale } from "@/modules/i18n";
import { settings$ } from "@/stores/settings-store";
import { subscriptions$ } from "@/stores/subscriptions-store";

import { leftToPayWidget } from "./left-to-pay-widget";
import { nextUpWidget } from "./next-up-widget";
import { leftToPayProps, nextUpProps } from "./widget-data";
import { widgetLogos } from "./widget-logos";

export const refreshWidgets = async () => {
  if (!settings$.onboardingDone.peek()) return;
  const subs = Object.values(subscriptions$.byId.peek());
  const domains = subs.flatMap(sub => (sub.status === "active" && sub.domain !== null ? [sub.domain] : []));
  const input = {
    subs,
    today: localToday(new Date()),
    main: settings$.mainCurrency.peek(),
    rates: settings$.rates.peek(),
    locale: makeLocale(settings$.language.peek(), settings$.digits.peek()),
    logos: await widgetLogos(domains),
  };
  nextUpWidget.updateSnapshot(nextUpProps(input));
  leftToPayWidget.updateSnapshot(leftToPayProps(input));
};
