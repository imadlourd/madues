import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { useLocale } from "@/hooks/use-locale";

const STEPS = [0, 1, 2, 3] as const;

export function StepBar({ step }: { step: number }) {
  const { s, num } = useLocale();
  return (
    <View style={styles.bar} accessibilityLabel={s.onboarding.step(num(step + 1), num(STEPS.length))}>
      {STEPS.map(index => (
        <View key={index} style={styles.segment(index <= step)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  bar: {
    flexDirection: "row",
    gap: theme.space.sm,
  },
  segment: (done: boolean) => ({
    flex: 1,
    height: theme.size.stepper,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    backgroundColor: done ? theme.colors.text : theme.colors.border,
  }),
}));
