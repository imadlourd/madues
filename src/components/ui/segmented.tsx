import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <View role="radiogroup" accessibilityLabel={label} style={styles.group}>
      {options.map(option => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            variant={selected ? "surface" : "ghost"}
            role="radio"
            aria-checked={selected}
            onPress={() => {
              onChange(option.value);
            }}
            style={styles.option(selected)}
          >
            <Text variant={selected ? "strong" : "body"} tone={selected ? "default" : "muted"}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const INSET = 3;

const styles = StyleSheet.create(theme => ({
  group: {
    flexDirection: "row",
    padding: INSET,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.segment,
  },
  option: (selected: boolean) => ({
    flex: 1,
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.sm,
    borderCurve: theme.curve,
    borderWidth: 0,
    backgroundColor: selected ? theme.colors.surface : "transparent",
  }),
}));
