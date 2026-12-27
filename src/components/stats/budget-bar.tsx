import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { budgetState, type Currency } from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";

interface Props {
  chargesMinor: number;
  currency: Currency;
}

export function BudgetBar({ chargesMinor, currency }: Props) {
  const locale = useLocale();
  const { s } = locale;
  const budget = useValue(settings$.budgetMinor);
  const over = budget !== null && budgetState(chargesMinor, budget) === "over";
  const share = budget === null ? 0 : Math.min(1, chargesMinor / budget);

  return (
    <View style={styles.block}>
      <Text tone="muted">{s.stats.thisMonth}</Text>
      <Text variant="figure" style={styles.number}>
        {locale.money(chargesMinor, currency)}
      </Text>
      {budget === null ? (
        <Text variant="label" tone="muted">
          {s.stats.noBudget}
        </Text>
      ) : (
        <>
          <View style={styles.track}>
            <View style={styles.fill(share, over)} />
            <View style={styles.rest(share)} />
          </View>
          <Text variant="label" tone={over ? "due" : "muted"}>
            {over
              ? s.stats.over(locale.money(chargesMinor - budget, currency), locale.money(budget, currency))
              : s.stats.ofBudget(locale.money(chargesMinor, currency), locale.money(budget, currency))}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  block: { gap: theme.space.sm },
  number: { fontVariant: ["tabular-nums"] },
  track: {
    flexDirection: "row",
    height: theme.size.bar,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    overflow: "hidden",
  },
  fill: (share: number, over: boolean) => ({
    flex: share,
    backgroundColor: over ? theme.colors.due : theme.colors.accent,
  }),
  rest: (share: number) => ({ flex: 1 - share, backgroundColor: theme.colors.segment }),
}));
