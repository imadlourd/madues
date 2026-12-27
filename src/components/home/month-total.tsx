import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import type { Currency, MonthTotal as Total, YearMonth } from "@/modules/billing";
import type { DigitStyle } from "@/modules/i18n";

interface Props {
  total: Total;
  month: YearMonth;
  currency: Currency;
}

export function MonthTotal({ total, month, currency }: Props) {
  const locale = useLocale();
  const label = {
    leftToPay: locale.s.home.leftToPay,
    dueIn: locale.s.home.dueIn(locale.monthName(month.month)),
    paidIn: locale.s.home.paidIn(locale.monthName(month.month)),
  }[total.kind];

  return (
    <View style={styles.block} accessible accessibilityLabel={`${label}: ${locale.money(total.amountMinor, currency)}`}>
      <Text tone="muted">{label}</Text>
      <View style={styles.amount}>
        <Text variant="display" style={styles.figure(locale.digits)}>
          {locale.amount(total.amountMinor)}
        </Text>
        <Text variant="heading" tone="muted">
          {locale.currency(currency)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  block: { gap: theme.space.xxs },
  amount: { flexDirection: "row", alignItems: "baseline", gap: theme.space.sm },
  // why: Western digits keep the condensed face in Arabic too; Eastern digits need the Arabic one.
  figure: (digits: DigitStyle) =>
    digits === "eastern"
      ? { fontVariant: ["tabular-nums"] }
      : { fontFamily: theme.text.display.fontFamily, fontVariant: ["tabular-nums"] },
}));
