// why: Legend State updates a stored object in place, so an object read keeps its identity across changes and the
import { useValue } from "@legendapp/state/react";

import type { Rates, ReminderSettings, Subscription } from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";
import { subscriptions$ } from "@/stores/subscriptions-store";

export const useSubscriptionList = (): Subscription[] => useValue(() => Object.values(subscriptions$.byId.get()));

export const useSubscription = (id: string): Subscription | undefined =>
  useValue(() => {
    const sub = subscriptions$.byId[id]?.get();
    return sub === undefined ? undefined : { ...sub };
  });

export const useRates = (): Rates => {
  const EUR = useValue(settings$.rates.EUR);
  const USD = useValue(settings$.rates.USD);
  return { EUR, USD };
};

export const useReminderSettings = (): ReminderSettings => {
  // why: a joined string compares by value, where a fresh array would re-render on every store change.
  const joined = useValue(() => settings$.reminder.days.get().join(","));
  const days = joined === "" ? [] : joined.split(",").map(Number);
  const hour = useValue(settings$.reminder.hour);
  const minute = useValue(settings$.reminder.minute);
  return { days, hour, minute };
};
