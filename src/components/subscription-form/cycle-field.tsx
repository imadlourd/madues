import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Segmented } from "@/components/ui/segmented";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";
import type { CycleUnit } from "@/modules/billing";

const UNITS: readonly CycleUnit[] = ["week", "month", "year"];

export function CycleField() {
  const { s } = useLocale();
  const { form$ } = useSubscriptionForm();
  const every = useValue(form$.every);
  const unit = useValue(form$.unit);

  return (
    <View style={styles.field}>
      <Text variant="label" tone="muted">
        {s.form.repeats}
      </Text>
      <View style={styles.row}>
        <Text>{s.form.every}</Text>
        <View style={styles.every}>
          <TextInput
            accessibilityLabel={s.form.howMany}
            value={every}
            onChangeText={text => {
              form$.every.set(text);
            }}
            keyboardType="number-pad"
            maxLength={2}
            style={styles.everyInput}
          />
        </View>
        <View style={styles.unit}>
          <Segmented
            label={s.form.repeats}
            options={UNITS.map(value => ({ value, label: s.form.unit[value] }))}
            value={unit}
            onChange={next => {
              form$.unit.set(next);
            }}
          />
        </View>
      </View>
    </View>
  );
}

const EVERY_WIDTH = 64;

const styles = StyleSheet.create(theme => ({
  field: { gap: theme.space.sm },
  row: { flexDirection: "row", alignItems: "center", gap: theme.space.sm },
  every: { width: EVERY_WIDTH },
  everyInput: { textAlign: "center" },
  unit: { flex: 1 },
}));
