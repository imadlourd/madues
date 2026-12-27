import { useValue } from "@legendapp/state/react";

import { SettingsGroup } from "@/components/settings/settings-group";
import { Segmented } from "@/components/ui/segmented";
import { useLocale } from "@/hooks/use-locale";
import { CURRENCIES } from "@/modules/billing";
import { settings$, settingsActions } from "@/stores/settings-store";

const OPTIONS = CURRENCIES.map(value => ({ value, label: value }));

export function CurrencySettings() {
  const { s } = useLocale();
  const mainCurrency = useValue(settings$.mainCurrency);
  return (
    <SettingsGroup title={s.settings.mainCurrency}>
      <Segmented
        label={s.settings.mainCurrency}
        options={OPTIONS}
        value={mainCurrency}
        onChange={settingsActions.setMainCurrency}
      />
    </SettingsGroup>
  );
}
