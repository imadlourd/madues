import { router } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { LogoTile } from "@/components/ui/logo-tile";
import { PaymentBadge } from "@/components/ui/payment-badge";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import type { PaymentMethodKind } from "@/modules/billing";

interface Props {
  id: string;
  name: string;
  domain: string | null;
  when: string;
  amount: string;
  shareNote: string | null;
  rise: string | null;
  payment: PaymentMethodKind | null;
  first: boolean;
}

export function PaymentRow({ id, name, domain, when, amount, shareNote, rise, payment, first }: Props) {
  return (
    <Pressable
      variant="ghost"
      onPress={() => {
        router.push({ pathname: "/subscription/[id]", params: { id } });
      }}
      style={styles.row(first)}
    >
      <LogoTile name={name} domain={domain} size="md" />
      <View style={styles.text}>
        <View style={styles.title}>
          <Text variant="strong" numberOfLines={1} style={styles.name}>
            {name}
          </Text>
          {payment === null ? null : <PaymentBadge kind={payment} />}
        </View>
        <Text variant="label" tone="muted">
          {when}
          {rise === null ? null : (
            <Text variant="label" tone="due">
              {`  ↑ ${rise}`}
            </Text>
          )}
        </Text>
      </View>
      <View style={styles.money}>
        <Text variant="strong" style={styles.amount}>
          {amount}
        </Text>
        {shareNote === null ? null : (
          <Text variant="caption" tone="muted">
            {shareNote}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  row: (first: boolean) => ({
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: theme.space.md,
    minHeight: theme.size.row,
    paddingHorizontal: 0,
    paddingVertical: theme.space.sm,
    borderRadius: 0,
    borderCurve: theme.curve,
    borderTopWidth: first ? 0 : 1,
    borderTopColor: theme.colors.divider,
  }),
  text: { flex: 1, minWidth: 0 },
  title: { flexDirection: "row", alignItems: "center", gap: theme.space.xs },
  name: { flexShrink: 1 },
  money: { alignItems: "flex-end" },
  amount: { fontVariant: ["tabular-nums"] },
}));
