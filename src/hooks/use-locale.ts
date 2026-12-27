import { useValue } from "@legendapp/state/react";

import { makeLocale } from "@/modules/i18n";
import { settings$ } from "@/stores/settings-store";

export const useLocale = () => {
  const language = useValue(settings$.language);
  const digits = useValue(settings$.digits);
  return makeLocale(language, digits);
};
