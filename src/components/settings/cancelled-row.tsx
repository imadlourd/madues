import { Alert, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { LogoTile } from "@/components/ui/logo-tile";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { localToday } from "@/modules/billing";
import { subscriptionsActions } from "@/stores/subscriptions-store";

interface Props {
  id: string;
  name: string;
  domain: string | null;
  price: string;
}

export function CancelledRow({ id, name, domain, price }: Props) {
  const { s } = useLocale();

  const confirmDelete = () => {
    Alert.alert(s.form.deleteTitle(name), s.form.deleteBody, [
      { text: s.cancel, style: "cancel" },
      {
        text: s.settings.deleteForGood,
        style: "destructive",
        onPress: () => {
          subscriptionsActions.remove(id);
        },
      },
    ]);
  };

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.faded}>
          <LogoTile name={name} domain={domain} size="md" />
        </View>
        <View style={styles.text}>
          <Text variant="strong">{name}</Text>
          <Text variant="label" tone="muted">
            {price}
          </Text>
        </View>
      </View>
      <View style={styles.buttons}>
        <Pressable
          variant="soft"
          onPress={() => {
            subscriptionsActions.restore(id, localToday(new Date()));
          }}
          style={styles.button}
        >
          <Text variant="strong">{s.settings.restore}</Text>
        </Pressable>
        <Pressable variant="danger" onPress={confirmDelete} style={styles.button}>
          <Text variant="strong" tone="danger">
            {s.settings.deleteForGood}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const FADED = 0.55;

const styles = StyleSheet.create(theme => ({
  card: {
    gap: theme.space.md,
    padding: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  top: { flexDirection: "row", alignItems: "center", gap: theme.space.md },
  faded: { opacity: FADED },
  text: { flex: 1 },
  buttons: { flexDirection: "row", gap: theme.space.sm },
  button: { flex: 1 },
}));
