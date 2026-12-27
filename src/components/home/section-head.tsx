import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";

export function SectionHead({ title, aside }: { title: string; aside?: string }) {
  return (
    <View style={styles.head}>
      <Text variant="heading" role="heading" aria-level={2}>
        {title}
      </Text>
      {aside === undefined ? null : (
        <Text variant="label" tone="muted">
          {aside}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
});
