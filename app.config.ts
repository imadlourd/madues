import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { ConfigContext, ExpoConfig } from "expo/config";
import { withDangerousMod, type ConfigPlugin } from "expo/config-plugins";

interface Variant {
  suffix: string;
}

const VARIANTS: Record<string, Variant> = {
  development: { suffix: " (Dev)" },
  preview: { suffix: " (Preview)" },
  production: { suffix: "" },
};

const WIDGET_BACKGROUNDS = ["madues_widget_dark.9.png", "madues_widget_light.9.png"];

// why: widgets ask for these by name while running, so the release resource shrinker would delete them.
const KEEP_WIDGET_BACKGROUNDS = `<?xml version="1.0" encoding="utf-8"?>
<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="@drawable/madues_widget_*" />
`;

// why: Android 11 and older cannot round a widget's corners, so its card is drawn on a stretchable rounded image.
const withWidgetBackgrounds: ConfigPlugin = config =>
  withDangerousMod(config, [
    "android",
    modConfig => {
      const { projectRoot, platformProjectRoot } = modConfig.modRequest;
      const drawables = path.join(platformProjectRoot, "app/src/main/res/drawable-xxhdpi");
      mkdirSync(drawables, { recursive: true });
      for (const file of WIDGET_BACKGROUNDS)
        copyFileSync(path.join(projectRoot, "assets/widgets", file), path.join(drawables, file));
      const raw = path.join(platformProjectRoot, "app/src/main/res/raw");
      mkdirSync(raw, { recursive: true });
      writeFileSync(path.join(raw, "madues_keep.xml"), KEEP_WIDGET_BACKGROUNDS);
      return modConfig;
    },
  ]);

export default ({ config }: ConfigContext): ExpoConfig => {
  const variant = VARIANTS[process.env.APP_VARIANT ?? "production"] ?? { suffix: "" };

  return withWidgetBackgrounds({
    ...config,
    name: `${config.name ?? "App"}${variant.suffix}`,
    slug: config.slug ?? "app",

    runtimeVersion: { policy: "fingerprint" },

    updates: {
      ...config.updates,
      checkAutomatically: "ON_LOAD",
      fallbackToCacheTimeout: 0,
      enableBsdiffPatchSupport: true,
    },

    ios: {
      ...config.ios,
      deploymentTarget: "16.4",
      infoPlist: {
        ...config.ios?.infoPlist,
        ITSAppUsesNonExemptEncryption: false,
      },
    },

    plugins: [
      // what: `expo install` adds the bare entry, and a second run of the plugin resets options to defaults.
      ...(config.plugins ?? []).filter(plugin => plugin !== "expo-build-properties"),
      [
        "expo-build-properties",
        {
          android: {
            enableMinifyInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
            usePrecompiledHeaders: true,
            minSdkVersion: 26,
          },
          ios: { ccacheEnabled: true },
        },
      ],
    ],
  });
};
