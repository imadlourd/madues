import { useValue } from "@legendapp/state/react";
import { router } from "expo-router";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { SectionHead } from "@/components/home/section-head";
import { Icon } from "@/components/ui/icon";
import { LogoTile } from "@/components/ui/logo-tile";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { findService, type PopularService } from "@/modules/services";
import { settings$, settingsActions } from "@/stores/settings-store";

export function ToFinishCard() {
  const { s } = useLocale();
  const ids = useValue(() => settings$.toFinish.get().join(","));
  const services = ids
    .split(",")
    .map(findService)
    .filter((service): service is PopularService => service !== undefined);
  if (services.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <SectionHead title={s.checklist.finishTitle} />
        <Text variant="label" tone="muted">
          {s.checklist.finishHint}
        </Text>
      </View>
      <View style={styles.sheet}>
        {services.map((service, index) => (
          <View key={service.id} style={styles.row(index === 0)}>
            <Pressable
              variant="ghost"
              onPress={() => {
                router.push({ pathname: "/subscription/new", params: { service: service.id, finish: "1" } });
              }}
              style={styles.open}
            >
              <LogoTile name={service.name} domain={service.domain} size="sm" />
              <Text style={styles.name}>{service.name}</Text>
              <Icon name="add" tone="muted" />
            </Pressable>
            <Pressable
              variant="ghost"
              accessibilityLabel={s.checklist.dismiss(service.name)}
              onPress={() => {
                settingsActions.removeToFinish(service.id);
              }}
              style={styles.dismiss}
            >
              <Icon name="close" tone="faint" />
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  section: { gap: theme.space.md },
  head: { gap: theme.space.xxs },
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
    borderTopWidth: first ? 0 : 1,
    borderTopColor: theme.colors.divider,
  }),
  open: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: theme.space.md,
    minHeight: theme.size.row,
    paddingHorizontal: 0,
  },
  name: { flex: 1 },
  dismiss: { width: theme.size.touch, minHeight: theme.size.touch, paddingHorizontal: 0 },
}));
