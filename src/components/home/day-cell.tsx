import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { PaymentDay } from "@/components/home/payment-day";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import type { PaymentStatus } from "@/modules/billing";

export interface DayCellData {
  date: string;
  day: string;
  inMonth: boolean;
  isToday: boolean;
  isPast: boolean;
  first: { name: string; domain: string | null; status: PaymentStatus; trial: boolean } | null;
  count: number;
  countText: string;
  label: string;
}

interface Props {
  cell: DayCellData;
  selected: boolean;
  onPress: (date: string) => void;
}

const toneOf = (cell: DayCellData) => {
  if (cell.isToday) return "inverted";
  return cell.isPast ? "faint" : "default";
};

export function DayCell({ cell, selected, onPress }: Props) {
  if (!cell.inMonth) {
    return (
      <View style={styles.cell}>
        <Text tone="faint" style={styles.outside}>
          {cell.day}
        </Text>
      </View>
    );
  }

  return (
    <Pressable
      variant="ghost"
      accessibilityLabel={cell.label}
      aria-selected={selected}
      onPress={() => {
        onPress(cell.date);
      }}
      style={styles.press(selected)}
    >
      {cell.first === null ? (
        <View style={styles.plain(cell.isToday)}>
          <Text variant={cell.isToday ? "strong" : "body"} tone={toneOf(cell)}>
            {cell.day}
          </Text>
        </View>
      ) : (
        <PaymentDay
          name={cell.first.name}
          domain={cell.first.domain}
          status={cell.first.status}
          trial={cell.first.trial}
          isToday={cell.isToday}
          day={cell.day}
          count={cell.count}
          countText={cell.countText}
        />
      )}
    </Pressable>
  );
}

const FADED = 0.4;
const RING = 2;

const styles = StyleSheet.create(theme => ({
  cell: {
    flex: 1,
    height: theme.size.dayCell,
    alignItems: "center",
    justifyContent: "center",
  },
  outside: { opacity: FADED },
  press: (selected: boolean) => ({
    flex: 1,
    height: theme.size.dayCell,
    paddingHorizontal: 0,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    borderWidth: RING,
    borderColor: selected ? theme.colors.text : "transparent",
  }),
  plain: (isToday: boolean) => ({
    width: theme.size.todayDot,
    height: theme.size.todayDot,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: isToday ? theme.colors.text : "transparent",
  }),
}));
