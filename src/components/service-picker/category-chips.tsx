import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Chip } from "@/components/ui/chip";
import { useLocale } from "@/hooks/use-locale";
import { CATEGORIES, type Category } from "@/modules/billing";

const POPULAR_THEN_CATEGORIES: readonly (Category | undefined)[] = [undefined, ...CATEGORIES];

interface Props {
  value: Category | undefined;
  onChange: (category: Category | undefined) => void;
}

export function CategoryChips({ value, onChange }: Props) {
  const { s } = useLocale();
  return (
    <View style={styles.wrap}>
      {POPULAR_THEN_CATEGORIES.map(entry => (
        <Chip
          key={entry ?? "all"}
          label={entry === undefined ? s.picker.popular : s.categoryName[entry]}
          selected={entry === value}
          onPress={() => {
            onChange(entry);
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: theme.space.sm },
}));
