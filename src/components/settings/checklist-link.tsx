import { router } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";

export function ChecklistLink() {
  const { s } = useLocale();
  return (
    <Pressable
      variant="surface"
      accessibilityLabel={s.checklist.open}
      onPress={() => {
        router.push("/checklist");
      }}
      style={styles.row}
    >
      <View style={styles.text}>
        <Text>{s.checklist.open}</Text>
        <Text variant="label" tone="muted">
          {s.checklist.openDetail}
        </Text>
      </View>
      <Icon name="forward" tone="faint" directional />
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: theme.size.row,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  text: { flex: 1, gap: theme.space.xxs },
}));
