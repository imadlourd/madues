import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useSubscription } from "@/hooks/use-store-values";
import { priceRise } from "@/modules/billing";

export function PriceHistory({ id }: { id: string }) {
  const locale = useLocale();
  const sub = useSubscription(id);
  if (sub === undefined || sub.priceChanges.length === 0) return null;
  const rise = priceRise(sub);

  return (
    <View style={styles.card}>
      <Text variant="strong">{locale.s.extra.priceHistory}</Text>
      {rise === null ? null : (
        <Text tone={rise > 0 ? "due" : "paid"}>{locale.s.extra.priceSince(locale.percentChange(rise))}</Text>
      )}
      {sub.priceChanges.map(change => (
        <Text key={change.until} variant="label" tone="muted">
          {locale.s.extra.priceWas(locale.money(change.priceMinor, sub.currency), locale.shortDate(change.until))}
        </Text>
      ))}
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
}));
