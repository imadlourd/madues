import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Segmented } from "@/components/ui/segmented";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import { useRates } from "@/hooks/use-store-values";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";
import { CURRENCIES, parseMinor, priceInMain } from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";

const CURRENCY_OPTIONS = CURRENCIES.map(code => ({ value: code, label: code }));

export function PriceField() {
  const locale = useLocale();
  const { s } = locale;
  const { form$ } = useSubscriptionForm();
  const price = useValue(form$.price);
  const currency = useValue(form$.currency);
  const trial = useValue(form$.trial);
  const main = useValue(settings$.mainCurrency);
  const rates = useRates();

  const priceMinor = parseMinor(price);
  const converted = priceMinor === null ? null : locale.money(priceInMain({ priceMinor, currency }, main, rates), main);
  const rateCurrency = currency === "MAD" ? main : currency;
  const rateText = rateCurrency === "MAD" ? "" : locale.rate(rateCurrency, rates[rateCurrency], "MAD");

  return (
    <View style={styles.field}>
      <View style={styles.row}>
        <View style={styles.input}>
          <TextInput
            label={trial ? s.extra.priceAfterTrial : s.form.price}
            value={price}
            onChangeText={text => {
              form$.price.set(text);
            }}
            keyboardType="decimal-pad"
            placeholder="0.00"
          />
        </View>
        <View style={styles.currency}>
          <Segmented
            label={s.form.currency}
            options={CURRENCY_OPTIONS}
            value={currency}
            onChange={next => {
              form$.currency.set(next);
            }}
          />
        </View>
      </View>
      {converted === null ? null : (
        <Text variant="label" tone="muted">
          {currency === main ? s.form.shownAs(converted) : s.form.shownAsRate(converted, rateText)}
        </Text>
      )}
    </View>
  );
}

const CURRENCY_WIDTH = 184;

const styles = StyleSheet.create(theme => ({
  field: { gap: theme.space.sm },
  row: { flexDirection: "row", alignItems: "flex-end", gap: theme.space.sm },
  input: { flex: 1 },
  currency: { width: CURRENCY_WIDTH },
}));
