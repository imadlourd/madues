import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { RateField } from "@/components/settings/rate-field";
import { SettingsGroup } from "@/components/settings/settings-group";
import { SwitchRow } from "@/components/ui/switch-row";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useRates } from "@/hooks/use-store-values";
import type { IsoDate } from "@/modules/billing";
import type { Locale } from "@/modules/i18n";
import { settings$ } from "@/stores/settings-store";

const ratesStatus = (auto: boolean, updatedOn: IsoDate | null, locale: Locale) => {
  if (!auto) return locale.s.settings.ratesManual;
  return updatedOn === null ? undefined : locale.s.settings.ratesUpdated(locale.shortDate(updatedOn));
};

export function RateSettings() {
  const locale = useLocale();
  const { s } = locale;
  const rates = useRates();
  const auto = useValue(settings$.autoRates);
  const updatedOn = useValue(settings$.ratesUpdatedOn);
  const status = ratesStatus(auto, updatedOn, locale);

  return (
    <SettingsGroup title={s.settings.rates}>
      <SwitchRow title={s.settings.autoRates} detail={status} value$={settings$.autoRates} />
      <View style={styles.sheet}>
        <RateField currency="EUR" value={rates.EUR} first />
        <RateField currency="USD" value={rates.USD} first={false} />
      </View>
      <Text variant="label" tone="muted">
        {s.settings.ratesNote}
      </Text>
    </SettingsGroup>
  );
}

const styles = StyleSheet.create(theme => ({
  sheet: {
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
}));
