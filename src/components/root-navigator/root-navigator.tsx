import { useValue } from "@legendapp/state/react";
import { useIsRestoring } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { hideAsync } from "expo-splash-screen";
import { useEffect } from "react";
import { useUnistyles } from "react-native-unistyles";

import { useBackgroundWork } from "@/hooks/use-background-work";
import { useRatesSync } from "@/hooks/use-rates-sync";
import { useReminderSync } from "@/hooks/use-reminder-sync";
import { useThemeSync } from "@/hooks/use-theme-sync";
import { settings$ } from "@/stores/settings-store";

export function RootNavigator() {
  const { theme, rt } = useUnistyles();
  const isRestoring = useIsRestoring();
  const onboardingDone = useValue(settings$.onboardingDone);

  useThemeSync();
  useReminderSync();
  useRatesSync();
  useBackgroundWork();

  useEffect(() => {
    if (!isRestoring) void hideAsync();
  }, [isRestoring]);

  if (isRestoring) return null;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        statusBarStyle: rt.themeName === "dark" ? "light" : "dark",
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Protected guard={!onboardingDone}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={onboardingDone}>
        <Stack.Screen name="index" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="all" />
        <Stack.Screen name="stats" />
        <Stack.Screen name="checklist" />
        <Stack.Screen name="add" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen name="subscription/new" />
        <Stack.Screen name="subscription/[id]" />
      </Stack.Protected>
    </Stack>
  );
}
