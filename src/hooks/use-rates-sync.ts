import { useValue } from "@legendapp/state/react";
import { useEffect } from "react";

import { useLatestRates } from "@/api/rates";
import { settings$, settingsActions } from "@/stores/settings-store";

// why: conversions, widgets and the background refresh all read the rates from settings, not from the query.
export const useRatesSync = () => {
  const auto = useValue(settings$.autoRates);
  const appliedOn = useValue(settings$.ratesUpdatedOn);
  const { data } = useLatestRates({ queryConfig: { enabled: auto } });
  // why: an import, or switching automatic back on, leaves other rates in settings; the download is applied again.
  const latest = auto && data !== undefined && data.date !== appliedOn ? data : undefined;

  useEffect(() => {
    if (latest !== undefined) settingsActions.applyLatestRates(latest);
  }, [latest]);
};
