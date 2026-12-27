import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { OptionRow } from "@/components/ui/option-row";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useRates } from "@/hooks/use-store-values";
import { CURRENCIES, convert } from "@/modules/billing";
import { settings$, settingsActions } from "@/stores/settings-store";

const SAMPLE_MINOR = 2000;

export function CurrencyStep() {
  const { s, money } = useLocale();
  const main = useValue(settings$.mainCurrency);
  const rates = useRates();

  return (
    <View style={styles.step}>
      <View style={styles.heading}>
        <Text variant="title" role="heading" aria-level={2}>
          {s.onboarding.currencyTitle}
        </Text>
        <Text tone="muted">{s.onboarding.currencyBody}</Text>
      </View>
      <View style={styles.options}>
        {CURRENCIES.map(currency => (
          <OptionRow
            key={currency}
            label={s.currencyName[currency]}
            selected={currency === main}
            onPress={() => {
              settingsActions.setMainCurrency(currency);
            }}
          >
            <View style={styles.option}>
              <Text variant="figure" style={styles.code}>
                {currency}
              </Text>
              <View style={styles.names}>
                <Text variant="strong">{s.currencyName[currency]}</Text>
                <Text variant="label" tone="muted">
                  {money(convert(SAMPLE_MINOR, "USD", currency, rates), currency)}
                </Text>
              </View>
            </View>
          </OptionRow>
        ))}
      </View>
    </View>
  );
}

const CODE_WIDTH = 64;

const styles = StyleSheet.create(theme => ({
  step: { gap: theme.space.xxl },
  heading: { gap: theme.space.sm },
  options: { gap: theme.space.sm },
  option: { flexDirection: "row", alignItems: "center", gap: theme.space.md, paddingVertical: theme.space.md },
  code: { width: CODE_WIDTH },
  names: { flex: 1 },
}));
