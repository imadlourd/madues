import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";

type Kind = "paid" | "kept" | "cancel";

export function SwipeAction({ kind }: { kind: Kind }) {
  const { s } = useLocale();
  return (
    <View style={styles.action(kind)}>
      <Icon name={kind === "cancel" ? "close" : "check"} tone="inverted" />
      <Text variant="label" tone="inverted">
        {{ paid: s.home.paid, kept: s.extra.kept, cancel: s.cancel }[kind]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  action: (kind: Kind) => ({
    width: theme.size.swipeAction,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space.xxs,
    backgroundColor: kind === "cancel" ? theme.colors.due : theme.colors.paid,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  }),
}));
