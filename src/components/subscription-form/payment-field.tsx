import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Chip } from "@/components/ui/chip";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";
import { PAYMENT_METHOD_KINDS } from "@/modules/billing";

const CARD_DIGITS = 4;

export function PaymentField() {
  const { s } = useLocale();
  const { form$ } = useSubscriptionForm();
  const kind = useValue(form$.paymentKind);
  const detail = useValue(form$.paymentDetail);

  return (
    <View style={styles.field}>
      <Text variant="label" tone="muted">
        {s.extra.payment}
      </Text>
      <View style={styles.wrap}>
        <Chip
          label={s.extra.paymentNone}
          selected={kind === null}
          onPress={() => {
            form$.assign({ paymentKind: null, paymentDetail: "" });
          }}
        />
        {PAYMENT_METHOD_KINDS.map(option => (
          <Chip
            key={option}
            label={s.paymentName[option]}
            selected={option === kind}
            onPress={() => {
              form$.assign({ paymentKind: option, paymentDetail: "" });
            }}
          />
        ))}
      </View>
      {kind === "card" ? (
        <TextInput
          label={s.extra.cardDigits}
          value={detail}
          onChangeText={text => {
            form$.paymentDetail.set(text.replaceAll(/\D/g, "").slice(0, CARD_DIGITS));
          }}
          keyboardType="number-pad"
          maxLength={CARD_DIGITS}
        />
      ) : null}
      {kind === "other" ? (
        <TextInput
          label={s.extra.otherMethod}
          value={detail}
          onChangeText={text => {
            form$.paymentDetail.set(text);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  field: { gap: theme.space.sm },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: theme.space.sm },
}));
