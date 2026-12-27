import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { LogoTile } from "@/components/ui/logo-tile";
import { Text } from "@/components/ui/text";
import type { PaymentStatus } from "@/modules/billing";

interface Props {
  name: string;
  domain: string | null;
  status: PaymentStatus;
  trial: boolean;
  isToday: boolean;
  day: string;
  count: number;
  countText: string;
}

type Ring = "due" | "today" | "none";

const ringOf = (status: PaymentStatus, isToday: boolean): Ring => {
  if (status === "due") return "due";
  return isToday ? "today" : "none";
};

export function PaymentDay({ name, domain, status, trial, isToday, day, count, countText }: Props) {
  return (
    <View style={styles.wrap(status === "paid")}>
      <View style={styles.ring(ringOf(status, isToday), trial)}>
        <LogoTile name={name} domain={domain} size="sm" />
      </View>
      <View style={styles.badge}>
        <Text variant="badge">{day}</Text>
      </View>
      {count > 1 ? (
        <View style={styles.count}>
          <Text variant="badge" tone="inverted">
            {countText}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const FADED = 0.4;
const RING = 2;
const BADGE_OFFSET = -6;

const styles = StyleSheet.create(theme => ({
  wrap: (paid: boolean) => ({ opacity: paid ? FADED : 1 }),
  ring: (ring: Ring, trial: boolean) => ({
    padding: RING,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    borderWidth: RING,
    borderStyle: trial ? "dashed" : "solid",
    borderColor:
      trial && ring === "none"
        ? theme.colors.textMuted
        : { due: theme.colors.due, today: theme.colors.text, none: "transparent" }[ring],
  }),
  badge: {
    position: "absolute",
    end: BADGE_OFFSET,
    bottom: BADGE_OFFSET,
    minWidth: theme.size.badge,
    height: theme.size.badge,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  count: {
    position: "absolute",
    end: BADGE_OFFSET,
    top: BADGE_OFFSET,
    minWidth: theme.size.badge,
    height: theme.size.badge,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.text,
    alignItems: "center",
    justifyContent: "center",
  },
}));
