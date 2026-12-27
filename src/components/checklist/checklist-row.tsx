import type { Observable } from "@legendapp/state";
import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { LogoTile } from "@/components/ui/logo-tile";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

interface Props {
  id: string;
  name: string;
  domain: string;
  checked$: Observable<string[]>;
}

export function ChecklistRow({ id, name, domain, checked$ }: Props) {
  const checked = useValue(() => checked$.get().includes(id));

  return (
    <Pressable
      variant="ghost"
      role="checkbox"
      aria-checked={checked}
      accessibilityLabel={name}
      onPress={() => {
        checked$.set(list => (list.includes(id) ? list.filter(item => item !== id) : [...list, id]));
      }}
      style={styles.row}
    >
      <LogoTile name={name} domain={domain} size="sm" />
      <Text style={styles.name}>{name}</Text>
      <View style={styles.box(checked)}>{checked ? <Icon name="check" tone="inverted" /> : null}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: theme.space.md,
    minHeight: theme.size.row,
    paddingHorizontal: 0,
  },
  name: { flex: 1 },
  box: (checked: boolean) => ({
    width: theme.size.tileSm,
    height: theme.size.tileSm,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.sm,
    borderCurve: theme.curve,
    borderWidth: checked ? 0 : 2,
    borderColor: theme.colors.border,
    backgroundColor: checked ? theme.colors.accent : "transparent",
  }),
}));
