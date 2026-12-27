import { router } from "expo-router";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { LogoTile } from "@/components/ui/logo-tile";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

interface Props {
  id: string;
  name: string;
  domain: string;
}

export function ServiceRow({ id, name, domain }: Props) {
  return (
    <Pressable
      variant="ghost"
      onPress={() => {
        router.replace({ pathname: "/subscription/new", params: { service: id } });
      }}
      style={styles.row}
    >
      <LogoTile key={domain} name={name} domain={domain} size="sm" />
      <Text style={styles.name}>{name}</Text>
      <Icon name="forward" tone="faint" directional />
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: theme.space.md,
    minHeight: theme.size.row - theme.space.xs,
    paddingHorizontal: theme.space.md,
    borderRadius: 0,
    borderCurve: theme.curve,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
    backgroundColor: theme.colors.surface,
  },
  name: { flex: 1 },
}));
