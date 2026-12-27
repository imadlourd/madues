import { useState } from "react";
import { View } from "react-native";
import TurboImage from "react-native-turbo-image";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { initialOf, letterColour, logoUrl } from "@/modules/services";

type Size = "sm" | "md" | "lg";

interface Props {
  name: string;
  domain: string | null;
  size: Size;
}

const DECODE: Record<Size, number> = { sm: 32, md: 40, lg: 56 };

export function LogoTile({ name, domain, size }: Props) {
  const [failedDomain, setFailedDomain] = useState<string | null>(null);
  const [loadedDomain, setLoadedDomain] = useState<string | null>(null);
  const showImage = domain !== null && domain !== failedDomain;

  return (
    <View style={styles.tile(size, letterColour(name))}>
      {domain !== null && domain === loadedDomain ? null : (
        <Text variant={size === "lg" ? "title" : "strong"} tone="inverted" style={styles.letter}>
          {initialOf(name)}
        </Text>
      )}
      {showImage ? (
        <TurboImage
          source={{ uri: logoUrl(domain) }}
          resize={DECODE[size]}
          cachePolicy="dataCache"
          resizeMode="cover"
          onSuccess={() => {
            setLoadedDomain(domain);
          }}
          onFailure={() => {
            setFailedDomain(domain);
          }}
          style={styles.image(domain === loadedDomain)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  tile: (size: Size, colour: string) => ({
    width: { sm: theme.size.tileSm, md: theme.size.tileMd, lg: theme.size.tileLg }[size],
    height: { sm: theme.size.tileSm, md: theme.size.tileMd, lg: theme.size.tileLg }[size],
    borderRadius: { sm: theme.radius.sm, md: theme.radius.sm, lg: theme.radius.lg }[size],
    borderCurve: theme.curve,
    backgroundColor: colour,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  }),
  // why: the tile colours are dark in both themes, so the letter is white in both.
  letter: {
    textAlign: "center",
    color: theme.colors.onTile,
  },
  // why: the letter stays visible until the logo has arrived, so a slow download never shows an empty tile.
  image: (loaded: boolean) => ({
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.surface,
    opacity: loaded ? 1 : 0,
  }),
}));
