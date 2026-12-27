import { useValue } from "@legendapp/state/react";

import { CancelledRow } from "@/components/settings/cancelled-row";
import { SettingsGroup } from "@/components/settings/settings-group";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useRates, useSubscriptionList } from "@/hooks/use-store-values";
import { priceInMain } from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";

export function CancelledList() {
  const locale = useLocale();
  const { s } = locale;
  const list = useSubscriptionList();
  const byId = Object.fromEntries(list.map(sub => [sub.id, sub]));
  const main = useValue(settings$.mainCurrency);
  const rates = useRates();

  const cancelled = Object.values(byId)
    .filter(sub => sub.status === "cancelled")
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <SettingsGroup title={s.settings.cancelled}>
      {cancelled.length === 0 ? (
        <Text tone="muted">{s.settings.noneCancelled}</Text>
      ) : (
        cancelled.map(sub => (
          <CancelledRow
            key={sub.id}
            id={sub.id}
            name={sub.name}
            domain={sub.domain}
            price={s.form.priceCycle(
              locale.money(priceInMain(sub, main, rates), main),
              s.form.cycle(sub.cycle.every, locale.num(sub.cycle.every), sub.cycle.unit)
            )}
          />
        ))
      )}
    </SettingsGroup>
  );
}
