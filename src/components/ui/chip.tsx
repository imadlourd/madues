import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      variant={selected ? "primary" : "surface"}
      role="checkbox"
      aria-checked={selected}
      onPress={onPress}
      style={styles.chip}
    >
      <Text variant="label" tone={selected ? "inverted" : "default"}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  chip: {
    minHeight: theme.size.chip,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
  },
}));
