import type { StyleProp, ViewStyle } from "react-native";
import { Touchable, type TouchableProps } from "react-native-gesture-handler";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

type Variant = "primary" | "surface" | "soft" | "paid" | "danger" | "ghost";

interface Props extends Omit<TouchableProps, "style"> {
  variant?: Variant;
  style?: StyleProp<ViewStyle>;
}

const ThemedTouchable = withUnistyles(Touchable);

export function Pressable({ variant = "primary", style, ...rest }: Props) {
  return <ThemedTouchable role="button" activeOpacity={0.7} style={[styles.base(variant), style]} {...rest} />;
}

const styles = StyleSheet.create(theme => ({
  base: (variant: Variant) => ({
    alignItems: "center",
    justifyContent: "center",
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    borderWidth: variant === "surface" ? 1 : 0,
    borderColor: theme.colors.border,
    backgroundColor: {
      primary: theme.colors.accent,
      surface: theme.colors.surface,
      soft: theme.colors.surfaceMuted,
      paid: theme.colors.paidSoft,
      danger: theme.colors.dangerSoft,
      ghost: "transparent",
    }[variant],
  }),
}));
