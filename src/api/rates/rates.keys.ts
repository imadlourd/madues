import { queryOptions } from "@tanstack/react-query";

import { fetchLatestRates } from "./rates.requests";

export const rateQueries = {
  all: () => ["rates"] as const,

  latest: () =>
    queryOptions({
      queryKey: [...rateQueries.all(), "latest"],
      queryFn: ({ signal }) => fetchLatestRates(signal),
    }),
};
