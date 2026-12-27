import { router } from "expo-router";
import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import {
  BackupSettings,
  BudgetSettings,
  CancelledList,
  ChecklistLink,
  CurrencySettings,
  LanguageSettings,
  RateSettings,
  ReminderSettings,
} from "@/components/settings";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";

const ThemedScrollView = withUnistyles(KeyboardAwareScrollView);
const KEYBOARD_GAP = 64;

export default function SettingsScreen() {
  const { s } = useLocale();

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
          {s.settings.title}
        </Text>
      </View>
      <ThemedScrollView
        bottomOffset={KEYBOARD_GAP}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <LanguageSettings />

        <CurrencySettings />
        <RateSettings />
        <BudgetSettings />
        <ChecklistLink />
        <ReminderSettings />
        <CancelledList />
        <BackupSettings />

        <Text variant="label" tone="muted" style={styles.footer}>
          {`maDues 1.0\n${s.settings.footer}`}
        </Text>
      </ThemedScrollView>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: rt.insets.top,
  },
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
    paddingTop: theme.space.md,
    paddingBottom: rt.insets.bottom + theme.space.xxxl,
  },
  footer: { textAlign: "center" },
}));
