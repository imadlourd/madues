import type { IsoDate, Rates } from "@/modules/billing";

export interface LatestRates {
  date: IsoDate;
  madPerUnit: Rates;
}
