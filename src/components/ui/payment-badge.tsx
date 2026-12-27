import { View } from "react-native";
import TurboImage from "react-native-turbo-image";
import { StyleSheet } from "react-native-unistyles";

import { Icon, type IconName } from "@/components/ui/icon";
import type { PaymentMethodKind } from "@/modules/billing";
import { logoUrl } from "@/modules/services";

const BRAND_DOMAIN: Partial<Record<PaymentMethodKind, string>> = {
  googlePlay: "play.google.com",
  googleWallet: "wallet.google.com",
  paypal: "paypal.com",
  apple: "apple.com",
};

const GENERIC_ICON: Record<PaymentMethodKind, IconName> = {
  googlePlay: "more",
  googleWallet: "more",
  paypal: "more",
  apple: "more",
  card: "card",
  bank: "bank",
  cash: "cash",
  phoneBill: "phone",
  other: "more",
};

const DECODE = 20;

export function PaymentBadge({ kind }: { kind: PaymentMethodKind }) {
  const domain = BRAND_DOMAIN[kind];
  return (
    <View style={styles.badge}>
      {domain === undefined ? (
        <Icon name={GENERIC_ICON[kind]} tone="muted" />
      ) : (
        <TurboImage
          source={{ uri: logoUrl(domain) }}
          resize={DECODE}
          cachePolicy="dataCache"
          resizeMode="contain"
          style={styles.logo}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  badge: { width: theme.size.icon, height: theme.size.icon, alignItems: "center", justifyContent: "center" },
  logo: { width: theme.size.icon, height: theme.size.icon },
}));
