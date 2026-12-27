import { useObservable } from "@legendapp/state/react";
import type { ReactNode } from "react";
import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { CategoryField } from "@/components/subscription-form/category-field";
import { CycleField } from "@/components/subscription-form/cycle-field";
import { FormBar } from "@/components/subscription-form/form-bar";
import { FormIdentity } from "@/components/subscription-form/form-identity";
import { NameField } from "@/components/subscription-form/name-field";
import { NextPaymentField } from "@/components/subscription-form/next-payment-field";
import { NoteField } from "@/components/subscription-form/note-field";
import { PaymentField } from "@/components/subscription-form/payment-field";
import { PriceField } from "@/components/subscription-form/price-field";
import { RemindField } from "@/components/subscription-form/remind-field";
import { ShareField } from "@/components/subscription-form/share-field";
import { TrialField } from "@/components/subscription-form/trial-field";
import { SubscriptionFormContext, formFromDraft } from "@/hooks/use-subscription-form";
import type { SubscriptionDraft } from "@/stores/subscriptions-store";

const ThemedScrollView = withUnistyles(KeyboardAwareScrollView);
const KEYBOARD_GAP = 64;

interface Props {
  initial: SubscriptionDraft;
  onSave: (draft: SubscriptionDraft) => void;
  children?: ReactNode;
}

export function SubscriptionForm({ initial, onSave, children }: Props) {
  const form$ = useObservable(() => formFromDraft(initial));

  return (
    <SubscriptionFormContext value={{ form$, base: initial, onSave }}>
      <View style={styles.screen}>
        <FormBar />
        <ThemedScrollView
          bottomOffset={KEYBOARD_GAP}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <FormIdentity />
          <NameField />
          <CategoryField />
          <TrialField />
          <PriceField />
          <CycleField />
          <NextPaymentField />
          <ShareField />
          <PaymentField />
          <RemindField />
          <NoteField />
          {children}
        </ThemedScrollView>
      </View>
    </SubscriptionFormContext>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: rt.insets.top,
  },
  content: {
    gap: theme.space.xl,
    paddingHorizontal: theme.space.xl,
    paddingTop: theme.space.sm,
    paddingBottom: rt.insets.bottom + theme.space.xxxl,
  },
}));
