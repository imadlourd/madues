import { Alert } from "react-native";

import type { Subscription } from "@/modules/billing";
import type { Locale } from "@/modules/i18n";
import { subscriptionsActions } from "@/stores/subscriptions-store";

export const askToCancel = (sub: Subscription, locale: Locale) => {
  const { renewal, extra } = locale.s;
  const hint = sub.payment === null ? undefined : extra.cancelHint[sub.payment.kind];
  Alert.alert(renewal.cancelTitle(sub.name), hint ?? renewal.cancelBody, [
    { text: renewal.notNow, style: "cancel" },
    {
      text: renewal.markCancelled,
      style: "destructive",
      onPress: () => {
        subscriptionsActions.cancel(sub.id);
      },
    },
  ]);
};
