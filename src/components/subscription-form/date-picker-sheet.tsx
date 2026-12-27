// what: the Material picker ignores the app language; a Modal is its own window, so it needs a gesture root.
import { useState } from "react";
import { Modal, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { addMonths, calendarWeeks, monthOf, parseIso, type IsoDate, type YearMonth } from "@/modules/billing";

interface Props {
  value: IsoDate;
  today: IsoDate;
  onPick: (date: IsoDate) => void;
  onClose: () => void;
}

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;

type DayLook = "selected" | "today" | "plain" | "outside";

const lookOf = (date: IsoDate, month: YearMonth, value: IsoDate, today: IsoDate): DayLook => {
  if (parseIso(date).month !== month.month) return "outside";
  if (date === value) return "selected";
  return date === today ? "today" : "plain";
};

export function DatePickerSheet({ value, today, onPick, onClose }: Props) {
  const locale = useLocale();
  const [month, setMonth] = useState<YearMonth>(() => monthOf(value));

  return (
    <Modal transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.backdrop}>
        <Pressable variant="ghost" accessibilityLabel={locale.s.cancel} onPress={onClose} style={styles.dismiss}>
          <View />
        </Pressable>
        <View style={styles.sheet}>
          <Text variant="heading" role="heading" aria-level={2}>
            {locale.s.form.pickDate}
          </Text>
          <View style={styles.head}>
            <Text variant="strong">{`${locale.monthName(month.month)} ${locale.num(month.year)}`}</Text>
            <View style={styles.arrows}>
              <Pressable
                variant="ghost"
                accessibilityLabel={locale.s.home.previousMonth}
                onPress={() => {
                  setMonth(current => addMonths(current, -1));
                }}
                style={styles.arrow}
              >
                <Icon name="back" directional />
              </Pressable>
              <Pressable
                variant="ghost"
                accessibilityLabel={locale.s.home.nextMonth}
                onPress={() => {
                  setMonth(current => addMonths(current, 1));
                }}
                style={styles.arrow}
              >
                <Icon name="forward" directional />
              </Pressable>
            </View>
          </View>
          <View style={styles.week}>
            {WEEKDAYS.map(index => (
              <Text key={index} variant="caption" tone="muted" style={styles.weekday}>
                {locale.weekdayShort(index)}
              </Text>
            ))}
          </View>
          {calendarWeeks(month).map(week => (
            <View key={week[0]} style={styles.week}>
              {week.map(date => {
                const look = lookOf(date, month, value, today);
                return (
                  <Pressable
                    key={date}
                    variant="ghost"
                    accessibilityLabel={locale.longDate(date)}
                    aria-selected={look === "selected"}
                    onPress={() => {
                      onPick(date);
                    }}
                    style={styles.day}
                  >
                    <View style={styles.dot(look)}>
                      <Text
                        variant={look === "selected" ? "strong" : "body"}
                        tone={look === "selected" ? "inverted" : "default"}
                        style={styles.dayText(look)}
                      >
                        {locale.num(parseIso(date).day)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
          <Pressable variant="soft" onPress={onClose} style={styles.cancel}>
            <Text variant="strong">{locale.s.cancel}</Text>
          </Pressable>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const SCRIM = "rgba(0, 0, 0, 0.45)";
const OUTSIDE = 0.35;
const RING = 1.5;

const styles = StyleSheet.create((theme, rt) => ({
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: SCRIM },
  dismiss: { flex: 1, borderRadius: 0, borderCurve: theme.curve },
  sheet: {
    gap: theme.space.sm,
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.xl,
    paddingBottom: rt.insets.bottom + theme.space.lg,
    borderTopStartRadius: theme.radius.xl,
    borderTopEndRadius: theme.radius.xl,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.surface,
  },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  arrows: { flexDirection: "row" },
  arrow: { width: theme.size.touch, paddingHorizontal: 0 },
  week: { flexDirection: "row" },
  weekday: { flex: 1, textAlign: "center" },
  day: { flex: 1, height: theme.size.dayCell, paddingHorizontal: 0 },
  dot: (look: DayLook) => ({
    width: theme.size.todayDot,
    height: theme.size.todayDot,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: look === "today" ? RING : 0,
    borderColor: theme.colors.text,
    backgroundColor: look === "selected" ? theme.colors.text : "transparent",
  }),
  dayText: (look: DayLook) => ({ opacity: look === "outside" ? OUTSIDE : 1 }),
  cancel: { minHeight: theme.size.field, borderRadius: theme.radius.md, borderCurve: theme.curve },
}));
