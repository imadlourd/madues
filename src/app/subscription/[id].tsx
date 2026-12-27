import { useLocalSearchParams } from "expo-router";
import { Alert } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { PriceHistory, SpentHistory, SubscriptionForm } from "@/components/subscription-form";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { useSubscription } from "@/hooks/use-store-values";
import { useToday } from "@/hooks/use-today";
import { leaveScreen } from "@/lib/leave-screen";
import { priceMoved } from "@/modules/billing";
import { subscriptionsActions, type PriceEdit } from "@/stores/subscriptions-store";

export default function EditSubscriptionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s } = useLocale();
  const sub = useSubscription(id);
  const today = useToday();

  if (sub === undefined) return null;

  const confirmDelete = () => {
    Alert.alert(s.form.deleteTitle(sub.name), s.form.deleteBody, [
      { text: s.cancel, style: "cancel" },
      {
        text: s.form.delete,
        style: "destructive",
        onPress: () => {
          leaveScreen();
          subscriptionsActions.remove(sub.id);
        },
      },
    ]);
  };

  return (
    <SubscriptionForm
      initial={sub}
      onSave={draft => {
        const save = (edit: PriceEdit) => {
          subscriptionsActions.update(sub.id, draft, edit, today);
          leaveScreen();
        };
        if (!priceMoved(sub, draft)) {
          save("fix");
          return;
        }
        Alert.alert(s.extra.priceEditTitle, s.extra.priceEditBody, [
          {
            text: s.extra.fixMistake,
            onPress: () => {
              save("fix");
            },
          },
          {
            text: s.extra.newPrice,
            onPress: () => {
              save("newPrice");
            },
          },
        ]);
      }}
    >
      <SpentHistory id={sub.id} />
      <PriceHistory id={sub.id} />
      <Pressable variant="danger" onPress={confirmDelete} style={styles.delete}>
        <Text variant="strong" tone="danger">
          {s.form.delete}
        </Text>
      </Pressable>
    </SubscriptionForm>
  );
}

const styles = StyleSheet.create(theme => ({
  delete: { minHeight: theme.size.field, borderRadius: theme.radius.md, borderCurve: theme.curve },
}));
