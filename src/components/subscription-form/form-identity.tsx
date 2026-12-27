import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { LogoTile } from "@/components/ui/logo-tile";
import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { parseEvery, useSubscriptionForm } from "@/hooks/use-subscription-form";
import { parseMinor, priceInMain } from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";

export function FormIdentity() {
  const locale = useLocale();
  const { form$, base } = useSubscriptionForm();
  const name = useValue(form$.name);
  const line = useValue(() => {
    const { price, currency, every, unit } = form$.get();
    const priceMinor = parseMinor(price);
    if (priceMinor === null) return null;
    const main = settings$.mainCurrency.get();
    const count = parseEvery(every) ?? 1;
    const amount = locale.money(priceInMain({ priceMinor, currency }, main, settings$.rates.get()), main);
    return locale.s.form.priceCycle(amount, locale.s.form.cycle(count, locale.num(count), unit));
  });

  return (
    <View style={styles.identity}>
      <LogoTile name={name === "" ? "?" : name} domain={base.domain} size="lg" />
      <View style={styles.text}>
        <Text variant="title" numberOfLines={2}>
          {name === "" ? locale.s.form.newTitle : name}
        </Text>
        {line === null ? null : <Text tone="muted">{line}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  identity: { flexDirection: "row", alignItems: "center", gap: theme.space.md },
  text: { flex: 1, gap: theme.space.xxs },
}));
