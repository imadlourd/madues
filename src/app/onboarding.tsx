import { useObservable } from "@legendapp/state/react";
import { useState } from "react";
import { ScrollView as RNScrollView, View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { Checklist } from "@/components/checklist";
import { CurrencyStep, LanguageStep, NotifyStep, StepBar } from "@/components/onboarding";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { requestReminderPermission } from "@/lib/notifications";
import { settingsActions } from "@/stores/settings-store";

const CHECKLIST_STEP = 2;
const LAST_STEP = 3;
const NOTHING_OWNED: ReadonlySet<string> = new Set();

const ScrollView = withUnistyles(RNScrollView);

const finish = async (ask: boolean) => {
  if (ask) await requestReminderPermission();
  settingsActions.finishOnboarding();
};

export default function OnboardingScreen() {
  const { s } = useLocale();
  const [step, setStep] = useState(0);
  const checked$ = useObservable<string[]>([]);
  const next = () => {
    if (step === CHECKLIST_STEP) settingsActions.setToFinish(checked$.peek());
    setStep(current => current + 1);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        {step > 0 ? (
          <Pressable
            variant="ghost"
            accessibilityLabel={s.back}
            onPress={() => {
              setStep(current => current - 1);
            }}
            style={styles.back}
          >
            <Icon name="back" directional />
          </Pressable>
        ) : null}
        <View style={styles.bar}>
          <StepBar step={step} />
        </View>
      </View>
      {step === CHECKLIST_STEP ? (
        <Checklist
          checked$={checked$}
          owned={NOTHING_OWNED}
          header={
            <View style={styles.checklistHead}>
              <Text variant="title" role="heading" aria-level={2}>
                {s.checklist.title}
              </Text>
              <Text tone="muted">{s.checklist.body}</Text>
            </View>
          }
        />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {step === 0 ? <LanguageStep /> : null}
          {step === 1 ? <CurrencyStep /> : null}
          {step === LAST_STEP ? <NotifyStep /> : null}
        </ScrollView>
      )}
      <View style={styles.footer}>
        {step === LAST_STEP ? (
          <Pressable
            variant="ghost"
            onPress={() => {
              void finish(false);
            }}
            style={styles.button}
          >
            <Text variant="strong">{s.onboarding.notifySkip}</Text>
          </Pressable>
        ) : null}
        <Pressable
          variant="primary"
          onPress={() => {
            if (step < LAST_STEP) next();
            else void finish(true);
          }}
          style={styles.button}
        >
          <Text variant="strong" tone="inverted">
            {step === LAST_STEP ? s.onboarding.notifyAllow : s.continue}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: rt.insets.top + theme.space.lg,
    paddingBottom: rt.insets.bottom + theme.space.lg,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
    paddingHorizontal: theme.space.xl,
    minHeight: theme.size.touch,
  },
  back: {
    width: theme.size.touch,
    paddingHorizontal: 0,
    marginStart: -theme.space.md,
  },
  bar: { flex: 1 },
  content: {
    paddingHorizontal: theme.space.xl,
    paddingTop: theme.space.xxxl,
    paddingBottom: theme.space.xl,
  },
  checklistHead: { gap: theme.space.sm, paddingTop: theme.space.xxxl },
  footer: {
    gap: theme.space.sm,
    paddingHorizontal: theme.space.xl,
  },
  button: {
    minHeight: theme.size.button,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
}));
