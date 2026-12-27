import { LegendList } from "@legendapp/list/react-native";
import { useValue } from "@legendapp/state/react";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { AllRow, RowDivider } from "@/components/all-subscriptions";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Segmented } from "@/components/ui/segmented";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import { useRates, useSubscriptionList } from "@/hooks/use-store-values";
import { convert, paymentAmount, type Subscription } from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";

type SortKey = "date" | "price" | "name";

const SEARCH_FROM = 15;
const ROW_HEIGHT = 72;

const nextDate = (sub: Subscription) => sub.nextPaymentDate;
const keyOf = (sub: Subscription) => sub.id;
const renderItem = ({ item }: { item: Subscription }) => <AllRow id={item.id} />;

export default function AllSubscriptionsScreen() {
  const { s } = useLocale();
  const list = useSubscriptionList();
  const main = useValue(settings$.mainCurrency);
  const rates = useRates();
  const [sort, setSort] = useState<SortKey>("date");
  const [query, setQuery] = useState("");

  const active = list.filter(sub => sub.status === "active");
  const needle = query.trim().toLowerCase();
  const priceOf = (sub: Subscription) => convert(paymentAmount(sub, nextDate(sub)), sub.currency, main, rates);
  const compare: Record<SortKey, (a: Subscription, b: Subscription) => number> = {
    date: (a, b) => nextDate(a).localeCompare(nextDate(b)),
    price: (a, b) => priceOf(b) - priceOf(a),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  const shown = active.filter(sub => needle === "" || sub.name.toLowerCase().includes(needle)).sort(compare[sort]);

  return (
    <View style={styles.screen}>
      <View style={styles.head}>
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
            {s.extra.allTitle}
          </Text>
        </View>
        {active.length >= SEARCH_FROM ? (
          <TextInput
            accessibilityLabel={s.extra.searchMine}
            placeholder={s.extra.searchMine}
            value={query}
            onChangeText={setQuery}
          />
        ) : null}
        <Segmented
          label={s.extra.allTitle}
          options={[
            { value: "date", label: s.extra.sortDate },
            { value: "price", label: s.extra.sortPrice },
            { value: "name", label: s.extra.sortName },
          ]}
          value={sort}
          onChange={setSort}
        />
      </View>
      <View style={styles.listArea}>
        <LegendList
          style={styles.list}
          data={shown}
          renderItem={renderItem}
          keyExtractor={keyOf}
          recycleItems
          estimatedItemSize={ROW_HEIGHT}
          ItemSeparatorComponent={RowDivider}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Text tone="muted" style={styles.none}>
              {s.extra.noneFound}
            </Text>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: { flex: 1, backgroundColor: theme.colors.background, paddingTop: rt.insets.top },
  head: { gap: theme.space.md, paddingHorizontal: theme.space.xl, paddingBottom: theme.space.md },
  bar: { flexDirection: "row", alignItems: "center", gap: theme.space.xs, paddingVertical: theme.space.sm },
  back: { width: theme.size.touch, paddingHorizontal: 0, marginStart: -theme.space.md },
  listArea: { flex: 1, paddingHorizontal: theme.space.xl, paddingBottom: rt.insets.bottom + theme.space.md },
  list: {
    flex: 1,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  none: { padding: theme.space.lg },
}));
