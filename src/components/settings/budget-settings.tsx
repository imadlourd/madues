import { useValue } from "@legendapp/state/react";
import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { SettingsGroup } from "@/components/settings/settings-group";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import { minorToInput, parseMinor } from "@/modules/billing";
import { settings$, settingsActions } from "@/stores/settings-store";

export function BudgetSettings() {
  const locale = useLocale();
  const { s } = locale;
  const budget = useValue(settings$.budgetMinor);
  const main = useValue(settings$.mainCurrency);
  // why: a draft only while typing, so "600," can sit in the field; otherwise it shows the saved budget.
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? (budget === null ? "" : minorToInput(budget));

  return (
    <SettingsGroup title={s.stats.budget}>
      <View style={styles.row}>
        <Text style={styles.label}>{s.stats.budgetLabel}</Text>
        <View style={styles.input}>
          <TextInput
            accessibilityLabel={s.stats.budgetLabel}
            value={text}
            keyboardType="decimal-pad"
            onChangeText={next => {
              setDraft(next);
              if (next.trim() === "") settingsActions.setBudget(null);
              const minor = parseMinor(next);
              if (minor !== null) settingsActions.setBudget(minor);
            }}
            onEndEditing={() => {
              setDraft(null);
            }}
            style={styles.field}
          />
        </View>
        <Text tone="muted" style={styles.unit}>
          {locale.currency(main)}
        </Text>
      </View>
      <Text variant="label" tone="muted">
        {s.stats.budgetHint}
      </Text>
    </SettingsGroup>
  );
}

const INPUT_WIDTH = 120;
const UNIT_WIDTH = 44;

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
    minHeight: theme.size.row,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  label: { flex: 1 },
  input: { width: INPUT_WIDTH },
  field: { textAlign: "right", paddingVertical: theme.space.sm },
  unit: { width: UNIT_WIDTH },
}));
