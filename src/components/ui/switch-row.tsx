import { Host, Switch } from "@expo/ui/jetpack-compose";
import type { Observable } from "@legendapp/state";
import { useValue } from "@legendapp/state/react";
import type { ReactNode } from "react";
import { View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { Text } from "@/components/ui/text";

// why: Material's default purple; the switch takes the design's ink like the other controls.
const ThemedSwitch = withUnistyles(Switch, theme => ({
  colors: {
    checkedTrackColor: theme.colors.accent,
    checkedThumbColor: theme.colors.surface,
    checkedBorderColor: theme.colors.accent,
    uncheckedTrackColor: theme.colors.segment,
    uncheckedThumbColor: theme.colors.textFaint,
    uncheckedBorderColor: theme.colors.border,
  },
}));

interface Props {
  title: string;
  detail?: string;
  value$: Observable<boolean>;
  onChange?: (value: boolean) => void;
  leading?: ReactNode;
  children?: ReactNode;
}

export function SwitchRow({ title, detail, value$, onChange, leading, children }: Props) {
  const value = useValue(value$);
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        {leading}
        <View style={styles.text}>
          <Text>{title}</Text>
          {detail === undefined ? null : (
            <Text variant="label" tone="muted">
              {detail}
            </Text>
          )}
        </View>
        <Host matchContents>
          <ThemedSwitch
            value={value}
            onCheckedChange={next => {
              value$.set(next);
              onChange?.(next);
            }}
          />
        </Host>
      </View>
      {value && children !== undefined ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  card: {
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  row: { flexDirection: "row", alignItems: "center", gap: theme.space.md, minHeight: theme.size.row },
  text: { flex: 1 },
  body: { gap: theme.space.md, paddingBottom: theme.space.md },
}));
