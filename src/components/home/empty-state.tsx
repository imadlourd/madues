import { router } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";

export function EmptyState() {
  const { s } = useLocale();
  return (
    <View style={styles.block}>
      <Text variant="heading" role="heading" aria-level={2}>
        {s.home.emptyTitle}
      </Text>
      <Text tone="muted">{s.home.emptyBody}</Text>
      <Pressable
        variant="primary"
        onPress={() => {
          router.push("/add");
        }}
        style={styles.button}
      >
        <Text variant="strong" tone="inverted">
          {s.home.emptyAction}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  block: { gap: theme.space.md, alignItems: "flex-start" },
  button: { minHeight: theme.size.field, borderRadius: theme.radius.lg, borderCurve: theme.curve },
}));
