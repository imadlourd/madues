import { useValue } from "@legendapp/state/react";
import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { DatePickerSheet } from "@/components/subscription-form/date-picker-sheet";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";
import { useToday } from "@/hooks/use-today";

interface Props {
  field: "nextPaymentDate" | "trialEndDate" | "startDate";
}

export function DateField({ field }: Props) {
  const locale = useLocale();
  const { form$ } = useSubscriptionForm();
  const date = useValue(form$[field]);
  const [picking, setPicking] = useState(false);
  const today = useToday();
  const label = {
    nextPaymentDate: locale.s.form.nextPayment,
    trialEndDate: locale.s.extra.trialEnds,
    startDate: locale.s.form.payingSince,
  }[field];

  return (
    <View style={styles.field}>
      <Text variant="label" tone="muted">
        {label}
      </Text>
      <Pressable
        variant="surface"
        accessibilityLabel={`${label}: ${locale.longDate(date)}`}
        onPress={() => {
          setPicking(true);
        }}
        style={styles.button}
      >
        <Text style={styles.text}>{locale.longDate(date)}</Text>
        <Icon name="calendar" tone="muted" />
      </Pressable>
      {picking ? (
        <DatePickerSheet
          value={date}
          today={today}
          onPick={picked => {
            form$[field].set(picked);
            setPicking(false);
          }}
          onClose={() => {
            setPicking(false);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  field: { gap: theme.space.sm },
  button: {
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: theme.size.field,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
  },
  text: { flex: 1 },
}));
