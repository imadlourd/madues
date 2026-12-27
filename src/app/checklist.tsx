import { useObservable } from "@legendapp/state/react";
import { router } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Checklist } from "@/components/checklist";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useSubscriptionList } from "@/hooks/use-store-values";
import { settings$, settingsActions } from "@/stores/settings-store";

export default function ChecklistScreen() {
  const { s } = useLocale();
  const subs = useSubscriptionList();
  const checked$ = useObservable<string[]>(settings$.toFinish.peek());
  const owned = new Set(subs.flatMap(sub => (sub.status === "active" && sub.domain !== null ? [sub.domain] : [])));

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
        <Text variant="title" role="heading" aria-level={1} style={styles.title}>
          {s.checklist.title}
        </Text>
      </View>
      <View style={styles.list}>
        <Checklist checked$={checked$} owned={owned} />
      </View>
      <View style={styles.footer}>
        <Pressable
          variant="primary"
          onPress={() => {
            settingsActions.setToFinish(checked$.peek());
            router.back();
          }}
          style={styles.button}
        >
          <Text variant="strong" tone="inverted">
            {s.checklist.save}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: rt.insets.top,
    paddingBottom: rt.insets.bottom + theme.space.lg,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.xs,
    paddingHorizontal: theme.space.xl,
    paddingVertical: theme.space.sm,
  },
  back: { width: theme.size.touch, paddingHorizontal: 0, marginStart: -theme.space.md },
  title: { flex: 1 },
  list: { flex: 1 },
  footer: { paddingHorizontal: theme.space.xl, paddingTop: theme.space.md },
  button: { minHeight: theme.size.button, borderRadius: theme.radius.lg, borderCurve: theme.curve },
}));
