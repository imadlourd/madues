import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Chip } from "@/components/ui/chip";
import { SwitchRow } from "@/components/ui/switch-row";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";

const QUICK_SHARES = ["50", "33", "25"] as const;
const PERCENT_DIGITS = 2;

export function ShareField() {
  const locale = useLocale();
  const { s } = locale;
  const { form$ } = useSubscriptionForm();
  const percent = useValue(form$.sharePercent);
  const shareWith = useValue(form$.shareWith);

  return (
    <SwitchRow title={s.extra.shared} value$={form$.shared}>
      <View style={styles.row}>
        <Text>{s.extra.iPay}</Text>
        {QUICK_SHARES.map(option => (
          <Chip
            key={option}
            label={`${locale.num(Number(option))}%`}
            selected={percent === option}
            onPress={() => {
              form$.sharePercent.set(option);
            }}
          />
        ))}
        <View style={styles.custom}>
          <TextInput
            accessibilityLabel={s.extra.iPay}
            value={percent}
            onChangeText={text => {
              form$.sharePercent.set(text.replaceAll(/\D/g, "").slice(0, PERCENT_DIGITS));
            }}
            keyboardType="number-pad"
            maxLength={PERCENT_DIGITS}
            style={styles.percent}
          />
        </View>
        <Text>%</Text>
      </View>
      <TextInput
        label={s.extra.shareWith}
        value={shareWith}
        placeholder={s.extra.shareWithPlaceholder}
        onChangeText={text => {
          form$.shareWith.set(text);
        }}
      />
    </SwitchRow>
  );
}

const PERCENT_WIDTH = 48;

const styles = StyleSheet.create(theme => ({
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: theme.space.sm },
  custom: { width: PERCENT_WIDTH },
  percent: { textAlign: "center", paddingHorizontal: theme.space.sm },
}));
