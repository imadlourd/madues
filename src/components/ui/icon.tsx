import { SymbolView, type AndroidSymbol, type SFSymbol } from "expo-symbols";
import { View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

export type IconName =
  | "settings"
  | "add"
  | "back"
  | "forward"
  | "close"
  | "search"
  | "calendar"
  | "bell"
  | "check"
  | "minus"
  | "delete"
  | "card"
  | "bank"
  | "cash"
  | "phone"
  | "more";

const SYMBOLS: Record<IconName, { ios: SFSymbol; android: AndroidSymbol }> = {
  settings: { ios: "gearshape", android: "settings" },
  add: { ios: "plus", android: "add" },
  back: { ios: "chevron.left", android: "chevron_left" },
  forward: { ios: "chevron.right", android: "chevron_right" },
  close: { ios: "xmark", android: "close" },
  search: { ios: "magnifyingglass", android: "search" },
  calendar: { ios: "calendar", android: "calendar_today" },
  bell: { ios: "bell", android: "notifications" },
  check: { ios: "checkmark", android: "check" },
  minus: { ios: "minus", android: "remove" },
  delete: { ios: "trash", android: "delete" },
  card: { ios: "creditcard", android: "credit_card" },
  bank: { ios: "building.columns", android: "account_balance" },
  cash: { ios: "banknote", android: "payments" },
  phone: { ios: "iphone", android: "smartphone" },
  more: { ios: "ellipsis", android: "more_horiz" },
};

export type IconTone = "default" | "muted" | "faint" | "inverted" | "danger";

const ThemedSymbol = withUnistyles(SymbolView, theme => ({ size: theme.size.icon }));

interface Props {
  name: IconName;
  tone?: IconTone;
  directional?: boolean;
}

export function Icon({ name, tone = "default", directional = false }: Props) {
  const symbol = (
    <ThemedSymbol
      name={SYMBOLS[name]}
      accessibilityElementsHidden
      importantForAccessibility="no"
      uniProps={theme => ({
        tintColor: {
          default: theme.colors.text,
          muted: theme.colors.textMuted,
          faint: theme.colors.textFaint,
          inverted: theme.colors.textInverted,
          danger: theme.colors.danger,
        }[tone],
      })}
    />
  );
  return directional ? <View style={styles.directional}>{symbol}</View> : symbol;
}

const styles = StyleSheet.create((_theme, rt) => ({
  directional: { transform: [{ scaleX: rt.rtl ? -1 : 1 }] },
}));
