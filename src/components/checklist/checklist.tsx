import { LegendList } from "@legendapp/list/react-native";
import type { Observable } from "@legendapp/state";
import type { ReactElement } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { ChecklistRow } from "@/components/checklist/checklist-row";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { checklistItems, type ChecklistItem } from "@/modules/services";

interface Props {
  checked$: Observable<string[]>;
  owned: ReadonlySet<string>;
  header?: ReactElement;
}

const keyOf = (item: ChecklistItem) => item.key;
const typeOf = (item: ChecklistItem) => item.type;
const ROW_HEIGHT = 64;

export function Checklist({ checked$, owned, header }: Props) {
  const { s } = useLocale();
  const renderItem = ({ item }: { item: ChecklistItem }) =>
    item.type === "header" ? (
      <Text variant="label" tone="muted" style={styles.header}>
        {s.categoryName[item.category]}
      </Text>
    ) : (
      <ChecklistRow id={item.id} name={item.name} domain={item.domain} checked$={checked$} />
    );

  return (
    <View style={styles.area}>
      <LegendList
        style={styles.frame}
        data={checklistItems(owned)}
        renderItem={renderItem}
        keyExtractor={keyOf}
        getItemType={typeOf}
        recycleItems
        estimatedItemSize={ROW_HEIGHT}
        ListHeaderComponent={header}
      />
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  area: { flex: 1, paddingHorizontal: theme.space.xl },
  frame: { flex: 1 },
  header: { paddingTop: theme.space.xl, paddingBottom: theme.space.xs },
}));
