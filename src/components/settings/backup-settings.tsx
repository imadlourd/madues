import { batch } from "@legendapp/state";
import { Alert } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { AutoBackupRow } from "@/components/settings/auto-backup-row";
import { SettingsGroup } from "@/components/settings/settings-group";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useToday } from "@/hooks/use-today";
import { pickBackupText, shareBackupFile } from "@/lib/backup-files";
import { applyDirection, needsDirectionChange } from "@/lib/layout-direction";
import { backupFileName, readBackup, writeBackup } from "@/modules/backup";
import type { Locale } from "@/modules/i18n";
import { settings$, settingsActions, settingsFromBackup } from "@/stores/settings-store";
import { subscriptions$, subscriptionsActions } from "@/stores/subscriptions-store";

const exportBackup = async (today: string, locale: Locale) => {
  const text = writeBackup({ settings: settings$.peek(), subscriptions: subscriptions$.byId.peek() }, new Date());
  await shareBackupFile(backupFileName(today), text, locale.s.extra.exportBackup);
};

const importBackup = async (locale: Locale) => {
  const text = await pickBackupText();
  if (text === null) return;
  const read = readBackup(text);
  if (!read.ok) {
    Alert.alert(locale.s.extra.importBackup, locale.s.extra.importBad);
    return;
  }
  Alert.alert(locale.s.extra.importTitle, locale.s.extra.importBody, [
    { text: locale.s.cancel, style: "cancel" },
    {
      text: locale.s.extra.importAction,
      style: "destructive",
      onPress: () => {
        batch(() => {
          subscriptionsActions.replaceAll(read.contents.subscriptions);
          settingsActions.replaceFrom(settingsFromBackup(read.contents.settings));
        });
        const language = settings$.language.peek();
        // why: a backup in Arabic, or from Arabic, needs the layout turned, which only a restart does.
        if (needsDirectionChange(language)) void applyDirection(language);
        else Alert.alert(locale.s.extra.importBackup, locale.s.extra.importDone);
      },
    },
  ]);
};

export function BackupSettings() {
  const locale = useLocale();
  const today = useToday();

  return (
    <SettingsGroup title={locale.s.extra.backup}>
      <Text variant="label" tone="muted">
        {locale.s.extra.backupNote}
      </Text>
      <Pressable
        variant="surface"
        onPress={() => {
          void exportBackup(today, locale);
        }}
        style={styles.button}
      >
        <Text variant="strong">{locale.s.extra.exportBackup}</Text>
      </Pressable>
      <Pressable
        variant="soft"
        onPress={() => {
          void importBackup(locale);
        }}
        style={styles.button}
      >
        <Text variant="strong">{locale.s.extra.importBackup}</Text>
      </Pressable>
      <AutoBackupRow />
    </SettingsGroup>
  );
}

const styles = StyleSheet.create(theme => ({
  button: { minHeight: theme.size.field, borderRadius: theme.radius.md, borderCurve: theme.curve },
}));
