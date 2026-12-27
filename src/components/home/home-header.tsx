import { router } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";

export function HomeHeader() {
  const { s } = useLocale();
  return (
    <View style={styles.header}>
      <Text variant="title" style={styles.wordmark}>
        maDues
      </Text>
      <View style={styles.actions}>
        <Pressable
          variant="surface"
          accessibilityLabel={s.home.settings}
          onPress={() => {
            router.push("/settings");
          }}
          style={styles.round}
        >
          <Icon name="settings" />
        </Pressable>
        <Pressable
          variant="primary"
          accessibilityLabel={s.home.add}
          onPress={() => {
            router.push("/add");
          }}
          style={styles.round}
        >
          <Icon name="add" tone="inverted" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  // why: the name is Latin in every language, so it keeps its own face in Arabic too.
  wordmark: { fontFamily: theme.text.title.fontFamily },
  actions: { flexDirection: "row", gap: theme.space.sm },
  round: {
    width: theme.size.touch,
    height: theme.size.touch,
    paddingHorizontal: 0,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
  },
}));
