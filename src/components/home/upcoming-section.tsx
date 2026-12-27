import { useValue } from "@legendapp/state/react";
import { Fragment } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { PaymentRow } from "@/components/home/payment-row";
import { RenewalAsk } from "@/components/home/renewal-ask";
import { SectionHead } from "@/components/home/section-head";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { usePaymentText } from "@/hooks/use-payment-text";
import {
  daysUntilRenewal,
  monthOf,
  monthsBetween,
  type IsoDate,
  type Payment,
  type Subscription,
  type YearMonth,
} from "@/modules/billing";
import type { Locale } from "@/modules/i18n";
import { settings$ } from "@/stores/settings-store";

const emptyText = (locale: Locale, month: YearMonth, today: IsoDate, selectedDay: IsoDate | undefined) => {
  if (selectedDay !== undefined) return locale.s.home.nothingThatDay;
  const offset = monthsBetween(monthOf(today), month);
  if (offset < 0) return locale.s.home.monthOver;
  if (offset === 0) return locale.s.home.nothingLeft;
  return locale.s.home.nothingIn(locale.monthName(month.month));
};

interface Props {
  upcoming: readonly Payment[];
  byId: Record<string, Subscription>;
  month: YearMonth;
  today: IsoDate;
  selectedDay: IsoDate | undefined;
}

export function UpcomingSection({ upcoming, byId, month, today, selectedDay }: Props) {
  const locale = useLocale();
  const textOf = usePaymentText();
  const asking = useValue(settings$.renewalCheck);

  return (
    <View style={styles.section}>
      <SectionHead
        title={locale.s.home.upcoming}
        aside={selectedDay === undefined ? locale.monthName(month.month) : locale.shortDate(selectedDay)}
      />
      <View style={styles.sheet}>
        {upcoming.length === 0 ? (
          <Text tone="muted" style={styles.none}>
            {emptyText(locale, month, today, selectedDay)}
          </Text>
        ) : (
          upcoming.map((payment, index) => {
            const sub = byId[payment.subscriptionId];
            if (sub === undefined) return null;
            const date = locale.shortDate(payment.date);
            const text = textOf(sub, payment.date, payment.amountMinor);
            const renewIn = asking && payment.date === sub.nextPaymentDate ? daysUntilRenewal(sub, today) : null;
            return (
              <Fragment key={`${sub.id}-${payment.date}`}>
                <PaymentRow
                  id={sub.id}
                  name={sub.name}
                  domain={sub.domain}
                  when={payment.kind === "trialEnd" ? locale.s.extra.trialEndsOn(date) : date}
                  amount={text.amount}
                  shareNote={text.shareNote}
                  rise={text.rise}
                  payment={sub.payment?.kind ?? null}
                  first={index === 0}
                />
                {renewIn === null ? null : <RenewalAsk sub={sub} days={renewIn} />}
              </Fragment>
            );
          })
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  section: { gap: theme.space.md },
  sheet: {
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  none: { paddingVertical: theme.space.lg },
}));
