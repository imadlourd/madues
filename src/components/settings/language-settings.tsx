import { useValue } from "@legendapp/state/react";
import { Alert } from "react-native";

import { SettingsGroup } from "@/components/settings/settings-group";
import { Segmented } from "@/components/ui/segmented";
import { useLocale } from "@/hooks/use-locale";
import { applyDirection, needsDirectionChange } from "@/lib/layout-direction";
import { DIGIT_OPTIONS, LANGUAGES, type Language } from "@/modules/i18n";
import { settings$, settingsActions } from "@/stores/settings-store";

export function LanguageSettings() {
  const { s } = useLocale();
  const language = useValue(settings$.language);
  const digits = useValue(settings$.digits);

  const choose = (next: Language) => {
    if (!needsDirectionChange(next)) {
      settingsActions.setLanguage(next);
      return;
    }
    Alert.alert(s.settings.restartTitle, s.settings.restartBody, [
      { text: s.cancel, style: "cancel" },
      {
        text: s.settings.restartAction,
        onPress: () => {
          settingsActions.setLanguage(next);
          void applyDirection(next);
        },
      },
    ]);
  };

  return (
    <SettingsGroup title={s.settings.language}>
      <Segmented
        label={s.settings.language}
        options={LANGUAGES.map(value => ({ value, label: s.languageName[value] }))}
        value={language}
        onChange={choose}
      />
      {language === "ar" ? (
        <Segmented
          label={s.settings.digits}
          options={DIGIT_OPTIONS}
          value={digits}
          onChange={settingsActions.setDigits}
        />
      ) : null}
    </SettingsGroup>
  );
}
