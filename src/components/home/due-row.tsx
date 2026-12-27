import { View } from "react-native";
import ReanimatedSwipeable, { SwipeDirection } from "react-native-gesture-handler/ReanimatedSwipeable";
import { StyleSheet } from "react-native-unistyles";

import { SwipeAction } from "@/components/home/swipe-action";
import { LogoTile } from "@/components/ui/logo-tile";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import type { DueKind } from "@/modules/billing";

interface Props {
  name: string;
  domain: string | null;
  kind: DueKind;
  note: string;
  amount: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const renderPaid = () => <SwipeAction kind="paid" />;
const renderKept = () => <SwipeAction kind="kept" />;
const renderCancel = () => <SwipeAction kind="cancel" />;

const THRESHOLD = 72;

export function DueRow({ name, domain, kind, note, amount, onConfirm, onCancel }: Props) {
  const { s } = useLocale();
  return (
    <ReanimatedSwipeable
      containerStyle={styles.container}
      renderRightActions={kind === "trialEnd" ? renderKept : renderPaid}
      renderLeftActions={renderCancel}
      rightThreshold={THRESHOLD}
      leftThreshold={THRESHOLD}
      overshootLeft={false}
      overshootRight={false}
      onSwipeableOpen={direction => {
        if (direction === SwipeDirection.LEFT) onConfirm();
        else onCancel();
      }}
    >
      <View style={styles.card}>
        <View style={styles.top}>
          <LogoTile name={name} domain={domain} size="md" />
          <View style={styles.text}>
            <Text variant="strong" numberOfLines={1}>
              {name}
            </Text>
            <Text variant="label" tone="due">
              {note}
            </Text>
          </View>
          <Text variant="strong" style={styles.amount}>
            {amount}
          </Text>
        </View>
        <View style={styles.buttons}>
          <Pressable variant="paid" onPress={onConfirm} style={styles.button}>
            <Text variant="strong" tone="paid">
              {kind === "trialEnd" ? s.extra.kept : s.home.paid}
            </Text>
          </Pressable>
          <Pressable variant="soft" onPress={onCancel} style={styles.button}>
            <Text>{s.home.cancelSubscription}</Text>
          </Pressable>
        </View>
      </View>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create(theme => ({
  container: {
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  card: {
    gap: theme.space.md,
    padding: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  top: { flexDirection: "row", alignItems: "center", gap: theme.space.md },
  text: { flex: 1, minWidth: 0 },
  amount: { fontVariant: ["tabular-nums"] },
  buttons: { flexDirection: "row", gap: theme.space.sm },
  button: { flex: 1 },
}));
