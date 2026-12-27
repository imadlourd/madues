import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { askToCancel } from "@/lib/ask-to-cancel";
import type { Subscription } from "@/modules/billing";
import { subscriptionsActions } from "@/stores/subscriptions-store";

interface Props {
  sub: Subscription;
  days: number;
}

export function RenewalAsk({ sub, days }: Props) {
  const locale = useLocale();
  const { renewal } = locale.s;

  return (
    <View style={styles.block}>
      <Text variant="label" tone="due">
        {renewal.soon(days, locale.num(days))}
      </Text>
      <View style={styles.actions}>
        <Pressable
          variant="soft"
          onPress={() => {
            subscriptionsActions.keepRenewal(sub.id, sub.nextPaymentDate);
          }}
          style={styles.action}
        >
          <Text variant="label">{renewal.keep}</Text>
        </Pressable>
        <Pressable
          variant="soft"
          onPress={() => {
            askToCancel(sub, locale);
          }}
          style={styles.action}
        >
          <Text variant="label">{renewal.cancel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  block: { gap: theme.space.sm, paddingBottom: theme.space.md },
  actions: { flexDirection: "row", gap: theme.space.sm },
  action: {
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
  },
}));
