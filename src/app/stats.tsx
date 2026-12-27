import { useValue } from "@legendapp/state/react";
import { router } from "expo-router";
import { ScrollView as RNScrollView, View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { BudgetBar, CategoryBars, MonthBars } from "@/components/stats";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useRates, useSubscriptionList } from "@/hooks/use-store-values";
import { useToday } from "@/hooks/use-today";
import { categorySpend, chargesByMonth, monthCharges, monthOf } from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";

const ScrollView = withUnistyles(RNScrollView);

const SPAN = { back: 12, ahead: 3 };

export default function StatsScreen() {
  const { s } = useLocale();
  const subs = useSubscriptionList();
  const main = useValue(settings$.mainCurrency);
  const rates = useRates();
  const today = useToday();
  const money = { main, rates };

  return (
    <View style={styles.screen}>
      <View style={styles.bar}>
        <Pressable
          variant="ghost"
          accessibilityLabel={s.back}
          onPress={() => {
            router.back();
          }}
          style={styles.back}
        >
          <Icon name="back" directional />
        </Pressable>
        <Text variant="title" role="heading" aria-level={1}>
          {s.stats.title}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <BudgetBar chargesMinor={monthCharges(subs, monthOf(today), today, money)} currency={main} />
        <MonthBars months={chargesByMonth(subs, today, money, SPAN)} currency={main} />
        <CategoryBars categories={categorySpend(subs, money)} currency={main} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: { flex: 1, backgroundColor: theme.colors.background, paddingTop: rt.insets.top },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.xs,
    paddingHorizontal: theme.space.xl,
    paddingVertical: theme.space.sm,
  },
  back: { width: theme.size.touch, paddingHorizontal: 0, marginStart: -theme.space.md },
  content: {
    gap: theme.space.xxl,
    paddingHorizontal: theme.space.xl,
    paddingTop: theme.space.lg,
    paddingBottom: rt.insets.bottom + theme.space.xxxl,
  },
}));
