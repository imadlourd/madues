import { reloadAppAsync } from "expo";
import { I18nManager } from "react-native";

import type { Language } from "@/modules/i18n";

export const needsDirectionChange = (language: Language) => I18nManager.isRTL !== (language === "ar");

export const applyDirection = async (language: Language) => {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(language === "ar");
  await reloadAppAsync();
};
