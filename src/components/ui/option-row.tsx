import type { ReactNode } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";

interface Props {
  selected: boolean;
  onPress: () => void;
  label: string;
  children: ReactNode;
}

export function OptionRow({ selected, onPress, label, children }: Props) {
  return (
    <Pressable
      variant="surface"
      role="radio"
      aria-checked={selected}
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.row(selected)}
    >
      <View style={styles.content}>{children}</View>
      <View style={styles.mark(selected)} />
    </Pressable>
  );
}

const MARK = 22;
const MARK_ON = 7;
const MARK_OFF = 2;

const styles = StyleSheet.create(theme => ({
  row: (selected: boolean) => ({
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: theme.space.md,
    minHeight: theme.size.row,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: selected ? 2 : 1,
    borderColor: selected ? theme.colors.text : theme.colors.border,
  }),
  content: {
    flex: 1,
  },
  mark: (selected: boolean) => ({
    width: MARK,
    height: MARK,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    borderWidth: selected ? MARK_ON : MARK_OFF,
    borderColor: selected ? theme.colors.text : theme.colors.textFaint,
  }),
}));
