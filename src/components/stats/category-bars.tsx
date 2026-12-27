import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import type { Category, Currency } from "@/modules/billing";

interface Props {
  categories: readonly { category: Category; monthlyMinor: number }[];
  currency: Currency;
}

export function CategoryBars({ categories, currency }: Props) {
  const locale = useLocale();
  const most = Math.max(1, ...categories.map(entry => entry.monthlyMinor));

  return (
    <View style={styles.block}>
      <Text variant="heading" role="heading" aria-level={2}>
        {locale.s.stats.byCategory}
      </Text>
      {categories.map(entry => (
        <View key={entry.category} style={styles.row}>
          <View style={styles.labels}>
            <Text style={styles.name}>{locale.s.categoryName[entry.category]}</Text>
            <Text variant="label" tone="muted">
              {locale.s.stats.perMonth(locale.money(entry.monthlyMinor, currency))}
            </Text>
          </View>
          <View style={styles.bar(entry.monthlyMinor / most)} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  block: { gap: theme.space.md },
  row: { gap: theme.space.xs },
  labels: { flexDirection: "row", alignItems: "baseline", gap: theme.space.sm },
  name: { flex: 1 },
  bar: (share: number) => ({
    width: `${Math.max(share * 100, 1)}%`,
    height: theme.size.bar,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.accent,
  }),
}));
