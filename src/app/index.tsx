import { useValue } from "@legendapp/state/react";
import { useState } from "react";
import { ScrollView as RNScrollView, View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import {
  DueSection,
  EmptyState,
  HomeHeader,
  MonthCalendar,
  BudgetLine,
  MonthTotal,
  SpendSummary,
  ToFinishCard,
  UpcomingSection,
} from "@/components/home";
import { useRates, useSubscriptionList } from "@/hooks/use-store-values";
import { useToday } from "@/hooks/use-today";
import {
  addMonths,
  duePayments,
  monthCharges,
  monthOf,
  monthPayments,
  monthTotal,
  spendSummary,
  upcomingPayments,
  type IsoDate,
  type YearMonth,
} from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";

const ScrollView = withUnistyles(RNScrollView);

export default function HomeScreen() {
  const list = useSubscriptionList();
  const byId = Object.fromEntries(list.map(sub => [sub.id, sub]));
  const main = useValue(settings$.mainCurrency);
  const rates = useRates();

  const today = useToday();
  const [month, setMonth] = useState<YearMonth>(() => monthOf(today));
  const [direction, setDirection] = useState<-1 | 1>(1);
  const [selectedDay, setSelectedDay] = useState<IsoDate | undefined>(undefined);

  const subs = Object.values(byId);

  const payments = monthPayments(subs, month, today);
  const due = duePayments(subs, today);
  const upcoming = upcomingPayments(subs, month, today, selectedDay);
  const summary = spendSummary(subs, main, rates);
  const hasActive = summary.count + summary.trialCount > 0;

  const changeMonth = (step: -1 | 1) => {
    setDirection(step);
    setSelectedDay(undefined);
    setMonth(current => addMonths(current, step));
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <HomeHeader />
        {hasActive ? (
          <>
            <View style={styles.total}>
              <MonthTotal total={monthTotal(subs, month, today, { main, rates })} month={month} currency={main} />
              <BudgetLine chargesMinor={monthCharges(subs, monthOf(today), today, { main, rates })} currency={main} />
            </View>
            <MonthCalendar
              month={month}
              today={today}
              payments={payments}
              subscriptions={byId}
              selectedDay={selectedDay}
              onSelectDay={date => {
                setSelectedDay(current => (current === date ? undefined : date));
              }}
              onChangeMonth={changeMonth}
              direction={direction}
            />
            <DueSection due={due} byId={byId} />
            <ToFinishCard />
            <UpcomingSection upcoming={upcoming} byId={byId} month={month} today={today} selectedDay={selectedDay} />
            <SpendSummary summary={summary} currency={main} />
          </>
        ) : (
          <>
            <ToFinishCard />
            <EmptyState />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  total: { gap: theme.space.sm },
  content: {
    gap: theme.space.xxl,
    paddingHorizontal: theme.space.xl,
    paddingTop: rt.insets.top + theme.space.lg,
    paddingBottom: rt.insets.bottom + theme.space.xxxl,
  },
}));
