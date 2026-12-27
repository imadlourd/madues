import { linked } from "@legendapp/state";
import { useObservable, useValue } from "@legendapp/state/react";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { SwitchRow } from "@/components/ui/switch-row";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useToday } from "@/hooks/use-today";
import { backUpIfDue, pickBackupFolder } from "@/lib/auto-backup";
import type { IsoDate } from "@/modules/billing";
import { settings$, settingsActions } from "@/stores/settings-store";

const chooseFolder = async (today: IsoDate) => {
  const folder = await pickBackupFolder();
  if (folder === null) return;
  settingsActions.setBackupFolder(folder);
  await backUpIfDue(today);
};

export function AutoBackupRow() {
  const locale = useLocale();
  const { autoBackup } = locale.s;
  const today = useToday();
  const state = useValue(settings$.autoBackup);
  // why: the switch shows whether a folder is set; turning it on asks for the folder instead of flipping a flag.
  const on$ = useObservable(
    linked({
      get: () => settings$.autoBackup.folder.get() !== null,
      set: ({ value }) => {
        if (value) void chooseFolder(today);
        else settingsActions.setBackupFolder(null);
      },
    })
  );
  const detail = state.lastOn === null ? autoBackup.none : autoBackup.last(locale.shortDate(state.lastOn));

  return (
    <SwitchRow title={autoBackup.title} detail={state.folder === null ? autoBackup.detail : detail} value$={on$}>
      {state.failed ? (
        <>
          <Text variant="label" tone="due">
            {autoBackup.failed}
          </Text>
          <Pressable
            variant="soft"
            onPress={() => {
              void chooseFolder(today);
            }}
            style={styles.button}
          >
            <Text variant="strong">{autoBackup.pickAgain}</Text>
          </Pressable>
        </>
      ) : null}
    </SwitchRow>
  );
}

const styles = StyleSheet.create(theme => ({
  button: { minHeight: theme.size.field, borderRadius: theme.radius.md, borderCurve: theme.curve },
}));
