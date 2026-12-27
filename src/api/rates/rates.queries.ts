import { useQuery } from "@tanstack/react-query";

import type { QueryConfig } from "@/lib/react-query";

import { rateQueries } from "./rates.keys";

const TWELVE_HOURS = 12 * 60 * 60 * 1000;

interface UseLatestRatesOptions {
  queryConfig?: QueryConfig<typeof rateQueries.latest>;
}

export const useLatestRates = ({ queryConfig = {} }: UseLatestRatesOptions = {}) =>
  useQuery({ ...rateQueries.latest(), staleTime: TWELVE_HOURS, ...queryConfig });
