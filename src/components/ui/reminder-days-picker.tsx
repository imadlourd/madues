import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Chip } from "@/components/ui/chip";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { MAX_REMINDERS } from "@/modules/billing";

const OPTIONS = [7, 5, 3, 2, 1, 0] as const;

interface Props {
  value: readonly number[];
  onChange: (days: number[]) => void;
}

export function ReminderDaysPicker({ value, onChange }: Props) {
  const locale = useLocale();

  const toggle = (day: number) => {
    if (value.includes(day)) {
      if (value.length > 1) onChange(value.filter(item => item !== day));
      return;
    }
    if (value.length < MAX_REMINDERS) onChange([...value, day].sort((a, b) => b - a));
  };

  return (
    <View style={styles.block}>
      <View style={styles.wrap}>
        {OPTIONS.map(day => (
          <Chip
            key={day}
            label={locale.s.extra.dayOption(day, locale.num(day))}
            selected={value.includes(day)}
            onPress={() => {
              toggle(day);
            }}
          />
        ))}
      </View>
      <Text variant="caption" tone="muted">
        {locale.s.extra.upToThree}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  block: { gap: theme.space.sm },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: theme.space.sm },
}));
