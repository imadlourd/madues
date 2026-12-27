import { Alert, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";

import { DueRow } from "@/components/home/due-row";
import { SectionHead } from "@/components/home/section-head";
import { useLocale } from "@/hooks/use-locale";
import { usePaymentText } from "@/hooks/use-payment-text";
import { useToday } from "@/hooks/use-today";
import type { Payment, Subscription } from "@/modules/billing";
import type { Locale } from "@/modules/i18n";
import { subscriptionsActions } from "@/stores/subscriptions-store";

const LEAVE_MS = 200;
const LEAVE = FadeOut.duration(LEAVE_MS);

const cancelWithHint = (sub: Subscription, locale: Locale) => {
  subscriptionsActions.cancel(sub.id);
  const hint = sub.payment === null ? undefined : locale.s.extra.cancelHint[sub.payment.kind];
  if (hint !== undefined) Alert.alert(sub.name, hint);
};

interface Props {
  due: readonly Payment[];
  byId: Record<string, Subscription>;
}

export function DueSection({ due, byId }: Props) {
  const locale = useLocale();
  const textOf = usePaymentText();
  const today = useToday();
  if (due.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionHead title={locale.s.home.didYouPay} aside={locale.s.home.swipeHint} />
      {due.map(payment => {
        const sub = byId[payment.subscriptionId];
        if (sub === undefined) return null;
        const trial = payment.kind === "trialEnd";
        const date = locale.shortDate(payment.date);
        return (
          <Animated.View key={`${sub.id}-${payment.date}`} exiting={LEAVE} layout={LinearTransition}>
            <DueRow
              name={sub.name}
              domain={sub.domain}
              kind={payment.kind}
              note={trial ? locale.s.extra.trialEnded(date) : locale.s.home.wasDue(date)}
              amount={textOf(sub, payment.date, payment.amountMinor).amount}
              onConfirm={() => {
                if (trial) subscriptionsActions.keep(sub.id, today);
                else subscriptionsActions.markPaid(sub.id);
              }}
              onCancel={() => {
                cancelWithHint(sub, locale);
              }}
            />
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  section: { gap: theme.space.md },
}));
