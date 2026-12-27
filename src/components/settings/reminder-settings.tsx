import { Host, TimePickerDialog } from "@expo/ui/jetpack-compose";
import { useState } from "react";
import { View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { SettingsGroup } from "@/components/settings/settings-group";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { ReminderDaysPicker } from "@/components/ui/reminder-days-picker";
import { SwitchRow } from "@/components/ui/switch-row";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useReminderSettings } from "@/hooks/use-store-values";
import { settings$, settingsActions } from "@/stores/settings-store";

// why: Material tints the clock purple; the app's ink matches the rest of the design.
const ThemedTimePicker = withUnistyles(TimePickerDialog, theme => ({
  color: theme.colors.accent,
  elementColors: {
    containerColor: theme.colors.surface,
    clockDialColor: theme.colors.surfaceMuted,
    clockDialSelectedContentColor: theme.colors.textInverted,
    clockDialContentColor: theme.colors.text,
    selectorColor: theme.colors.accent,
    timeSelectorSelectedContainerColor: theme.colors.accent,
    timeSelectorSelectedContentColor: theme.colors.textInverted,
    timeSelectorContainerColor: theme.colors.surfaceMuted,
    timeSelectorContentColor: theme.colors.text,
  },
}));

const PICKER_YEAR = 2000;

export function ReminderSettings() {
  const locale = useLocale();
  const { s } = locale;
  const reminder = useReminderSettings();
  const [picking, setPicking] = useState(false);

  return (
    <SettingsGroup title={s.settings.reminders}>
      <View style={styles.sheet}>
        <View style={styles.days}>
          <Text style={styles.label}>{s.extra.defaultReminders}</Text>
          <ReminderDaysPicker
            value={reminder.days}
            onChange={days => {
              settingsActions.setReminderDays(days);
            }}
          />
        </View>
        <Pressable
          variant="ghost"
          onPress={() => {
            setPicking(true);
          }}
          style={styles.row(false)}
        >
          <Text style={styles.label}>{s.settings.time}</Text>
          <Text tone="muted">{locale.time(reminder.hour, reminder.minute)}</Text>
          <Icon name="forward" tone="faint" directional />
        </Pressable>
      </View>
      <SwitchRow title={s.renewal.setting} detail={s.renewal.settingDetail} value$={settings$.renewalCheck} />
      {picking ? (
        <Host matchContents>
          <ThemedTimePicker
            initialDate={new Date(PICKER_YEAR, 0, 1, reminder.hour, reminder.minute).toISOString()}
            is24Hour
            confirmButtonLabel={s.save}
            dismissButtonLabel={s.cancel}
            onDateSelected={date => {
              settingsActions.setReminderTime(date.getHours(), date.getMinutes());
              setPicking(false);
            }}
            onDismissRequest={() => {
              setPicking(false);
            }}
          />
        </Host>
      ) : null}
    </SettingsGroup>
  );
}

const styles = StyleSheet.create(theme => ({
  sheet: {
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  row: (first: boolean) => ({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: theme.space.sm,
    minHeight: theme.size.row,
    paddingHorizontal: 0,
    borderRadius: 0,
    borderCurve: theme.curve,
    borderTopWidth: first ? 0 : 1,
    borderTopColor: theme.colors.divider,
  }),
  label: { flex: 1 },
  days: { gap: theme.space.sm, paddingVertical: theme.space.md },
}));
