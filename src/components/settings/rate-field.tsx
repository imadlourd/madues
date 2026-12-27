import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import type { Rates } from "@/modules/billing";
import { settingsActions } from "@/stores/settings-store";

const parseRate = (text: string) => {
  const value = Number(text.trim().replace(",", "."));
  return Number.isFinite(value) && value > 0 ? value : null;
};

interface Props {
  currency: keyof Rates;
  value: number;
  first: boolean;
}

export function RateField({ currency, value, first }: Props) {
  const { s, currency: label } = useLocale();
  // why: a draft only while typing, so "10," can sit in the field; otherwise it shows the saved rate.
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? String(value);

  return (
    <View style={styles.row(first)}>
      <Text style={styles.label}>{s.settings.rateLabel(currency)}</Text>
      <View style={styles.input}>
        <TextInput
          accessibilityLabel={s.settings.rateLabel(currency)}
          value={text}
          keyboardType="decimal-pad"
          onChangeText={next => {
            setDraft(next);
            const rate = parseRate(next);
            if (rate !== null) settingsActions.setRate(currency, rate);
          }}
          onEndEditing={() => {
            setDraft(null);
          }}
          style={styles.field}
        />
      </View>
      <Text tone="muted" style={styles.unit}>
        {label("MAD")}
      </Text>
    </View>
  );
}

const INPUT_WIDTH = 104;
const UNIT_WIDTH = 44;

const styles = StyleSheet.create(theme => ({
  row: (first: boolean) => ({
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
    minHeight: theme.size.row,
    borderTopWidth: first ? 0 : 1,
    borderTopColor: theme.colors.divider,
  }),
  label: { flex: 1 },
  input: { width: INPUT_WIDTH },
  field: { textAlign: "right", paddingVertical: theme.space.sm },
  unit: { width: UNIT_WIDTH },
}));
