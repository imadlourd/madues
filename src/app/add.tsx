import { LegendList } from "@legendapp/list/react-native";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { CategoryChips, ServiceRow } from "@/components/service-picker";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import type { Category } from "@/modules/billing";
import { searchServices, type PopularService } from "@/modules/services";

const renderItem = ({ item }: { item: PopularService }) => (
  <ServiceRow id={item.id} name={item.name} domain={item.domain} />
);
const keyOf = (item: PopularService) => item.id;
const ROW_HEIGHT = 60;

export default function AddScreen() {
  const { s } = useLocale();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | undefined>(undefined);
  const services = searchServices(query, category);

  return (
    <View style={styles.screen}>
      <View style={styles.head}>
        <View style={styles.titleRow}>
          <Text variant="title" role="heading" aria-level={2}>
            {s.picker.title}
          </Text>
          <Pressable
            variant="ghost"
            accessibilityLabel={s.close}
            onPress={() => {
              router.back();
            }}
            style={styles.close}
          >
            <Icon name="close" />
          </Pressable>
        </View>
        <TextInput
          accessibilityLabel={s.picker.title}
          placeholder={s.picker.search}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          returnKeyType="search"
        />
        <Pressable
          variant="surface"
          onPress={() => {
            router.replace("/subscription/new");
          }}
          style={styles.custom}
        >
          <View style={styles.plus}>
            <Icon name="add" />
          </View>
          <View style={styles.customText}>
            <Text variant="strong">{s.picker.custom}</Text>
            <Text variant="label" tone="muted">
              {s.picker.customBody}
            </Text>
          </View>
        </Pressable>
        <CategoryChips value={category} onChange={setCategory} />
      </View>
      <View style={styles.listArea}>
        <LegendList
          style={styles.listFrame}
          data={services}
          renderItem={renderItem}
          keyExtractor={keyOf}
          recycleItems
          estimatedItemSize={ROW_HEIGHT}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Text tone="muted" style={styles.none}>
              {s.picker.noMatch}
            </Text>
          }
        />
      </View>
    </View>
  );
}

const DASH = 1.5;

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: rt.insets.top + theme.space.md,
  },
  head: { gap: theme.space.lg, paddingHorizontal: theme.space.xl, paddingBottom: theme.space.sm },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  close: { width: theme.size.touch, paddingHorizontal: 0, marginEnd: -theme.space.md },
  custom: {
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: theme.space.md,
    minHeight: theme.size.row,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  plus: {
    width: theme.size.tileMd,
    height: theme.size.tileMd,
    borderRadius: theme.radius.sm,
    borderCurve: theme.curve,
    borderWidth: DASH,
    borderStyle: "dashed",
    borderColor: theme.colors.textFaint,
    alignItems: "center",
    justifyContent: "center",
  },
  customText: { flex: 1 },
  listArea: {
    flex: 1,
    paddingHorizontal: theme.space.xl,
    paddingBottom: rt.insets.bottom + theme.space.md,
  },
  listFrame: {
    flex: 1,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    overflow: "hidden",
  },
  none: { padding: theme.space.lg },
}));
