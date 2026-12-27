import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { draftFromForm, useSubscriptionForm } from "@/hooks/use-subscription-form";
import { leaveScreen } from "@/lib/leave-screen";

export function FormBar() {
  const { s } = useLocale();
  const { form$, base, onSave } = useSubscriptionForm();
  const valid = useValue(() => draftFromForm(form$.get(), base) !== null);

  const save = () => {
    const draft = draftFromForm(form$.peek(), base);
    if (draft !== null) onSave(draft);
  };

  return (
    <View style={styles.bar}>
      <Pressable
        variant="ghost"
        accessibilityLabel={s.close}
        onPress={() => {
          leaveScreen();
        }}
        style={styles.close}
      >
        <Icon name="close" />
      </Pressable>
      <Pressable variant="primary" onPress={save} disabled={!valid} aria-disabled={!valid} style={styles.save(valid)}>
        <Text variant="strong" tone="inverted">
          {s.save}
        </Text>
      </Pressable>
    </View>
  );
}

const DISABLED = 0.4;

const styles = StyleSheet.create(theme => ({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.space.xl,
    paddingVertical: theme.space.sm,
  },
  close: { width: theme.size.touch, paddingHorizontal: 0, marginStart: -theme.space.md },
  save: (enabled: boolean) => ({
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    paddingHorizontal: theme.space.xl,
    opacity: enabled ? 1 : DISABLED,
  }),
}));
