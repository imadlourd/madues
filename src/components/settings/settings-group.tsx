import type { ReactNode } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";

export function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Text variant="heading" role="heading" aria-level={2}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  group: { gap: theme.space.md },
}));
