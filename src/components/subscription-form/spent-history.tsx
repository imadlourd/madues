import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useSubscription } from "@/hooks/use-store-values";
import { paidHistory } from "@/modules/billing";

const SHOWN_FIRST = 6;

export function SpentHistory({ id }: { id: string }) {
  const locale = useLocale();
  const sub = useSubscription(id);
  const [all, setAll] = useState(false);
  if (sub === undefined) return null;
  const paid = paidHistory(sub);
  if (paid.length === 0) return null;
  const total = paid.reduce((sum, payment) => sum + payment.amountMinor, 0);
  const shown = all ? paid : paid.slice(0, SHOWN_FIRST);

  return (
    <View style={styles.card}>
      <Text variant="strong">{locale.s.spent.title}</Text>
      <Text>{locale.s.spent.since(locale.money(total, sub.currency), locale.monthYear(sub.startDate))}</Text>
      {shown.map(payment => (
        <View key={payment.date} style={styles.row}>
          <Text variant="label" tone="muted">
            {locale.dayMonthYear(payment.date)}
          </Text>
          <Text variant="label" tone="muted">
            {locale.money(payment.amountMinor, sub.currency)}
          </Text>
        </View>
      ))}
      {paid.length > SHOWN_FIRST ? (
        <Pressable
          variant="ghost"
          onPress={() => {
            setAll(value => !value);
          }}
          style={styles.more}
        >
          <Text variant="label">{all ? locale.s.spent.showLess : locale.s.spent.showAll(locale.num(paid.length))}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  card: {
    gap: theme.space.xs,
    padding: theme.space.md,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  more: { alignSelf: "flex-start", minHeight: theme.size.touch },
}));
