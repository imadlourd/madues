import { I18nManager, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, FadeInLeft, FadeInRight, LinearTransition } from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import { scheduleOnRN } from "react-native-worklets";

import { DayCell, type DayCellData } from "@/components/home/day-cell";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import {
  calendarWeeks,
  parseIso,
  type IsoDate,
  type Payment,
  type Subscription,
  type YearMonth,
} from "@/modules/billing";

interface Props {
  month: YearMonth;
  today: IsoDate;
  payments: readonly Payment[];
  subscriptions: Record<string, Subscription>;
  selectedDay: IsoDate | undefined;
  onSelectDay: (date: IsoDate) => void;
  onChangeMonth: (step: -1 | 1) => void;
  direction: -1 | 1;
}

const RINGS = 12;
const SWIPE_DISTANCE = 50;
const SWIPE_VELOCITY = 600;
const ACTIVATE_X = 16;
const FAIL_Y = 12;
const ENTER_MS = 220;
const ENTER_EASING = Easing.bezier(0.23, 1, 0.32, 1);
const RESIZE = LinearTransition.duration(ENTER_MS).easing(Easing.bezier(0.77, 0, 0.175, 1));

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;

export function MonthCalendar(props: Props) {
  const { month, today, payments, subscriptions, selectedDay, onSelectDay, onChangeMonth, direction } = props;
  const locale = useLocale();
  const rtl = I18nManager.isRTL;

  const byDate = new Map<IsoDate, Payment[]>();
  for (const payment of payments) byDate.set(payment.date, [...(byDate.get(payment.date) ?? []), payment]);

  const toCell = (date: IsoDate): DayCellData => {
    const { month: m, day } = parseIso(date);
    const dayPayments = byDate.get(date) ?? [];
    // why: an unconfirmed payment needs the eye more than a paid one on the same day.
    const first = dayPayments.find(p => p.status === "due") ?? dayPayments[0];
    const sub = first === undefined ? undefined : subscriptions[first.subscriptionId];
    const names = dayPayments.flatMap(p => subscriptions[p.subscriptionId]?.name ?? []).join(", ");
    return {
      date,
      day: locale.num(day),
      inMonth: m === month.month,
      isToday: date === today,
      isPast: date < today,
      first:
        sub === undefined || first === undefined
          ? null
          : { name: sub.name, domain: sub.domain, status: first.status, trial: first.kind === "trialEnd" },
      count: dayPayments.length,
      countText: locale.num(dayPayments.length),
      label: names === "" ? locale.longDate(date) : `${locale.longDate(date)}: ${names}`,
    };
  };
  const weeks = calendarWeeks(month).map(week => week.map(toCell));

  const pan = usePanGesture({
    activeOffsetX: [-ACTIVATE_X, ACTIVATE_X],
    failOffsetY: [-FAIL_Y, FAIL_Y],
    onDeactivate: e => {
      if (e.canceled) return;
      const towardNext = e.translationX < -SWIPE_DISTANCE || e.velocityX < -SWIPE_VELOCITY;
      const towardPrevious = e.translationX > SWIPE_DISTANCE || e.velocityX > SWIPE_VELOCITY;
      if (!towardNext && !towardPrevious) return;
      // why: in a right-to-left layout the next month sits to the left, so the swipe goes the other way.
      const step = towardNext === rtl ? -1 : 1;
      scheduleOnRN(onChangeMonth, step);
    },
  });

  const entering =
    (direction === 1) === rtl
      ? FadeInLeft.duration(ENTER_MS).easing(ENTER_EASING)
      : FadeInRight.duration(ENTER_MS).easing(ENTER_EASING);

  return (
    <View style={styles.wrap}>
      <View style={styles.sheet("back")} />
      <View style={styles.sheet("mid")} />
      <View style={styles.rings} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: RINGS }, (_, index) => (
          <View key={index} style={styles.ring} />
        ))}
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View layout={RESIZE} style={styles.card}>
          <View style={styles.head}>
            <Text variant="heading" role="heading" aria-level={2} style={styles.monthName}>
              {locale.monthName(month.month)}{" "}
              <Text tone="muted" variant="body">
                {locale.num(month.year)}
              </Text>
            </Text>
            <View style={styles.arrows}>
              <Pressable
                variant="ghost"
                accessibilityLabel={locale.s.home.previousMonth}
                onPress={() => {
                  onChangeMonth(-1);
                }}
                style={styles.arrow}
              >
                <Icon name="back" directional />
              </Pressable>
              <Pressable
                variant="ghost"
                accessibilityLabel={locale.s.home.nextMonth}
                onPress={() => {
                  onChangeMonth(1);
                }}
                style={styles.arrow}
              >
                <Icon name="forward" directional />
              </Pressable>
            </View>
          </View>
          <View style={styles.weekdays}>
            {WEEKDAYS.map(index => (
              <Text key={index} variant="caption" tone="muted" style={styles.weekday}>
                {locale.weekdayShort(index)}
              </Text>
            ))}
          </View>
          <Animated.View key={`${month.year}-${month.month}`} entering={entering} style={styles.grid}>
            {weeks.map(week => (
              <View key={week[0]?.date} style={styles.week}>
                {week.map(cell => (
                  <DayCell key={cell.date} cell={cell} selected={cell.date === selectedDay} onPress={onSelectDay} />
                ))}
              </View>
            ))}
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const SHEET_HEIGHT = 40;

const styles = StyleSheet.create(theme => ({
  wrap: {
    paddingTop: theme.space.md,
    paddingBottom: theme.space.md,
  },
  sheet: (layer: "back" | "mid") => ({
    position: "absolute",
    start: layer === "back" ? theme.space.md : theme.space.xs,
    end: layer === "back" ? theme.space.md : theme.space.xs,
    bottom: layer === "back" ? 0 : theme.space.xs,
    height: SHEET_HEIGHT,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: layer === "back" ? theme.colors.sheetBack : theme.colors.sheetMid,
  }),
  rings: {
    position: "absolute",
    top: 0,
    start: theme.space.xxl,
    end: theme.space.xxl,
    flexDirection: "row",
    justifyContent: "space-between",
    zIndex: 2,
  },
  ring: {
    width: theme.size.ringWidth,
    height: theme.size.ringHeight,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.ring,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingTop: theme.space.xl,
    paddingHorizontal: theme.space.md,
    paddingBottom: theme.space.md,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingStart: theme.space.xs,
    paddingBottom: theme.space.sm,
  },
  monthName: { flexShrink: 1 },
  arrows: { flexDirection: "row" },
  arrow: { width: theme.size.touch, paddingHorizontal: 0 },
  weekdays: { flexDirection: "row", paddingBottom: theme.space.xs },
  weekday: { flex: 1, textAlign: "center" },
  grid: { gap: theme.space.xxs },
  week: { flexDirection: "row" },
}));
