import { router } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { PaymentBadge } from "@/components/ui/payment-badge";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import type { Currency, SpendSummary as Summary } from "@/modules/billing";

interface Props {
  summary: Summary;
  currency: Currency;
}

export function SpendSummary({ summary, currency }: Props) {
  const locale = useLocale();
  const { s } = locale;
  const label = locale.currency(currency);
  const showMethods = summary.byPayment.some(entry => entry.kind !== null);

  return (
    <View style={styles.block}>
      <Text tone="muted">{s.home.costAbout(summary.count, locale.num(summary.count))}</Text>
      <View style={styles.row}>
        <View style={styles.figure}>
          <Text variant="figure" style={styles.number}>
            {locale.amount(summary.monthlyMinor)}
          </Text>
          <Text variant="label" tone="muted">
            {s.home.perMonth(label)}
          </Text>
        </View>
        <View style={styles.figure}>
          <Text variant="figure" style={styles.number}>
            {locale.amount(summary.yearlyMinor)}
          </Text>
          <Text variant="label" tone="muted">
            {s.home.perYear(label)}
          </Text>
        </View>
      </View>
      {summary.trialCount === 0 ? null : (
        <Text variant="label" tone="muted">
          {s.extra.trialLine(
            summary.trialCount,
            locale.num(summary.trialCount),
            locale.money(summary.trialMonthlyMinor, currency)
          )}
        </Text>
      )}
      {showMethods ? (
        <View style={styles.methods}>
          <Text variant="strong">{s.extra.byPayment}</Text>
          {summary.byPayment.map(entry => (
            <View key={entry.kind ?? "none"} style={styles.method}>
              {entry.kind === null ? <View style={styles.noBadge} /> : <PaymentBadge kind={entry.kind} />}
              <Text style={styles.methodName}>
                {entry.kind === null ? s.extra.noMethod : s.paymentName[entry.kind]}
              </Text>
              <Text variant="label" tone="muted">
                {locale.money(entry.monthlyMinor, currency)}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      <Pressable
        variant="soft"
        onPress={() => {
          router.push("/all");
        }}
        style={styles.seeAll}
      >
        <Text variant="strong" style={styles.seeAllText}>
          {s.extra.seeAll}
        </Text>
        <Icon name="forward" directional />
      </Pressable>
      <Pressable
        variant="soft"
        onPress={() => {
          router.push("/stats");
        }}
        style={styles.seeAll}
      >
        <Text variant="strong" style={styles.seeAllText}>
          {s.stats.open}
        </Text>
        <Icon name="forward" directional />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  block: {
    gap: theme.space.md,
    paddingTop: theme.space.xl,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  row: { flexDirection: "row", gap: theme.space.lg },
  figure: { flex: 1 },
  number: { fontVariant: ["tabular-nums"] },
  methods: { gap: theme.space.sm, paddingTop: theme.space.sm },
  method: { flexDirection: "row", alignItems: "center", gap: theme.space.sm },
  noBadge: { width: theme.size.icon },
  methodName: { flex: 1 },
  seeAll: {
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: theme.size.field,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
  },
  seeAllText: { flex: 1 },
}));
