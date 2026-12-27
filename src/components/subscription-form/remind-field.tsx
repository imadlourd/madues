import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { ReminderDaysPicker } from "@/components/ui/reminder-days-picker";
import { SwitchRow } from "@/components/ui/switch-row";
import { useLocale } from "@/hooks/use-locale";
import { useReminderSettings } from "@/hooks/use-store-values";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";
import { requestReminderPermission } from "@/lib/notifications";
import { reminderDaysFor } from "@/modules/billing";

export function RemindField() {
  const locale = useLocale();
  const { s } = locale;
  const { form$ } = useSubscriptionForm();
  const own = useValue(form$.reminderDays);
  const trial = useValue(form$.trial);
  const reminder = useReminderSettings();

  const defaults = reminderDaysFor({ reminderDays: null, trialEndDate: trial ? "" : null }, reminder);
  const days = own ?? defaults;
  const time = locale.time(reminder.hour, reminder.minute);
  const detail = `${days.map(day => s.extra.dayOption(day, locale.num(day))).join(" · ")}, ${time}`;

  return (
    <SwitchRow
      title={s.form.remindMe}
      detail={detail}
      leading={<Icon name="bell" />}
      value$={form$.remind}
      onChange={value => {
        if (value) void requestReminderPermission();
      }}
    >
      <View style={styles.block}>
        <View style={styles.row}>
          <Chip
            label={s.extra.useDefaultReminders}
            selected={own === null}
            onPress={() => {
              form$.reminderDays.set(own === null ? [...defaults] : null);
            }}
          />
        </View>
        {own === null ? null : (
          <ReminderDaysPicker
            value={own}
            onChange={next => {
              form$.reminderDays.set(next);
            }}
          />
        )}
      </View>
    </SwitchRow>
  );
}

const styles = StyleSheet.create(theme => ({
  block: { gap: theme.space.md },
  row: { flexDirection: "row" },
}));
