import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { OptionRow } from "@/components/ui/option-row";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { applyDirection, needsDirectionChange } from "@/lib/layout-direction";
import { DIGIT_OPTIONS, LANGUAGES, type Language } from "@/modules/i18n";
import { settings$, settingsActions } from "@/stores/settings-store";

const choose = (language: Language) => {
  settingsActions.setLanguage(language);
  if (needsDirectionChange(language)) void applyDirection(language);
};

export function LanguageStep() {
  const { s } = useLocale();
  const language = useValue(settings$.language);
  const digits = useValue(settings$.digits);

  return (
    <View style={styles.step}>
      <View style={styles.heading}>
        <Text variant="title" role="heading" aria-level={2}>
          {s.onboarding.languageTitle}
        </Text>
        <Text tone="muted">{s.onboarding.languageBody}</Text>
      </View>
      <View style={styles.options}>
        {LANGUAGES.map(option => (
          <OptionRow
            key={option}
            label={s.languageName[option]}
            selected={option === language}
            onPress={() => {
              choose(option);
            }}
          >
            <Text variant="heading" lang={option}>
              {s.languageName[option]}
            </Text>
          </OptionRow>
        ))}
      </View>
      {language === "ar" ? (
        <View style={styles.options}>
          <Text tone="muted">{s.onboarding.digitsLabel}</Text>
          <View style={styles.digits}>
            {DIGIT_OPTIONS.map(option => (
              <View key={option.value} style={styles.digit}>
                <OptionRow
                  label={option.label}
                  selected={option.value === digits}
                  onPress={() => {
                    settingsActions.setDigits(option.value);
                  }}
                >
                  <Text variant="heading">{option.label}</Text>
                </OptionRow>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  step: { gap: theme.space.xxl },
  heading: { gap: theme.space.sm },
  options: { gap: theme.space.sm },
  digits: { flexDirection: "row", gap: theme.space.sm },
  digit: { flex: 1 },
}));
