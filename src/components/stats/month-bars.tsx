import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import type { Currency, MonthCharges } from "@/modules/billing";

interface Props {
  months: readonly MonthCharges[];
  currency: Currency;
}

const keyOf = (entry: MonthCharges) => `${entry.month.year}-${entry.month.month}`;

export function MonthBars({ months, currency }: Props) {
  const locale = useLocale();
  const { s } = locale;
  const current = months.reduce<MonthCharges | undefined>((last, entry) => (entry.ahead ? last : entry), undefined);
  const [picked, setPicked] = useState(current === undefined ? "" : keyOf(current));
  const shown = months.find(entry => keyOf(entry) === picked) ?? current;
  const most = Math.max(1, ...months.map(entry => entry.amountMinor));
  const nameOf = (entry: MonthCharges) => `${locale.monthName(entry.month.month)} ${locale.num(entry.month.year)}`;

  return (
    <View style={styles.block}>
      <Text variant="heading" role="heading" aria-level={2}>
        {s.stats.months}
      </Text>
      {shown === undefined ? null : (
        <Text variant="strong">{s.stats.monthAmount(nameOf(shown), locale.money(shown.amountMinor, currency))}</Text>
      )}
      <View style={styles.chart}>
        {months.map(entry => (
          <Pressable
            key={keyOf(entry)}
            variant="ghost"
            accessibilityLabel={s.stats.monthAmount(nameOf(entry), locale.money(entry.amountMinor, currency))}
            onPress={() => {
              setPicked(keyOf(entry));
            }}
            style={styles.column}
          >
            <View style={styles.bar(entry.amountMinor / most, entry.ahead, keyOf(entry) === picked)} />
          </Pressable>
        ))}
      </View>
      <Text variant="caption" tone="muted">
        {s.stats.monthsNote}
      </Text>
    </View>
  );
}

const CHART = 140;
const MIN_BAR = 2;

const styles = StyleSheet.create(theme => ({
  block: { gap: theme.space.sm },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: theme.space.xxs, height: CHART },
  column: { flex: 1, height: CHART, justifyContent: "flex-end", paddingHorizontal: 0 },
  bar: (share: number, ahead: boolean, picked: boolean) => ({
    alignSelf: "stretch",
    height: Math.max(MIN_BAR, share * CHART),
    borderTopLeftRadius: theme.space.xs,
    borderTopRightRadius: theme.space.xs,
    backgroundColor: ahead ? theme.colors.textFaint : theme.colors.accent,
    opacity: picked ? 1 : 0.6,
  }),
}));
