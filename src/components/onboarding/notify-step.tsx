import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";

export function NotifyStep() {
  const { s } = useLocale();
  return (
    <View style={styles.step}>
      <View style={styles.bell}>
        <Icon name="bell" />
      </View>
      <View style={styles.heading}>
        <Text variant="title" role="heading" aria-level={2}>
          {s.onboarding.notifyTitle}
        </Text>
        <Text tone="muted">{s.onboarding.notifyBody}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  step: { gap: theme.space.xl },
  heading: { gap: theme.space.sm },
  bell: {
    width: theme.size.tileLg,
    height: theme.size.tileLg,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
}));
