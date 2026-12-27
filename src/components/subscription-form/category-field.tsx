import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Chip } from "@/components/ui/chip";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";
import { CATEGORIES } from "@/modules/billing";

export function CategoryField() {
  const { s } = useLocale();
  const { form$ } = useSubscriptionForm();
  const category = useValue(form$.category);

  return (
    <View style={styles.field}>
      <Text variant="label" tone="muted">
        {s.extra.category}
      </Text>
      <View style={styles.row}>
        {CATEGORIES.map(option => (
          <Chip
            key={option}
            label={s.categoryName[option]}
            selected={option === category}
            onPress={() => {
              form$.category.set(option);
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  field: { gap: theme.space.sm },
  row: { flexDirection: "row", flexWrap: "wrap", gap: theme.space.sm },
}));
