import { useValue } from "@legendapp/state/react";
import { router, useLocalSearchParams } from "expo-router";

import { SubscriptionForm } from "@/components/subscription-form";
import { useToday } from "@/hooks/use-today";
import { FULL_SHARE } from "@/modules/billing";
import { findService } from "@/modules/services";
import { settings$, settingsActions } from "@/stores/settings-store";
import { subscriptionsActions } from "@/stores/subscriptions-store";

export default function NewSubscriptionScreen() {
  const { service, finish } = useLocalSearchParams<{ service?: string; finish?: string }>();
  const main = useValue(settings$.mainCurrency);
  const popular = service === undefined ? undefined : findService(service);
  const today = useToday();

  return (
    <SubscriptionForm
      initial={{
        name: popular?.name ?? "",
        domain: popular?.domain ?? null,
        priceMinor: 0,
        currency: main,
        cycle: { unit: "month", every: 1 },
        nextPaymentDate: today,
        startDate: today,
        remind: true,
        reminderDays: null,
        note: "",
        category: popular?.category ?? "other",
        payment: null,
        trialEndDate: null,
        sharePercent: FULL_SHARE,
        shareWith: "",
      }}
      onSave={draft => {
        subscriptionsActions.add(draft);
        if (finish !== undefined && service !== undefined) settingsActions.removeToFinish(service);
        router.dismissTo("/");
      }}
    />
  );
}
