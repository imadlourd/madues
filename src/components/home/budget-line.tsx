import { useValue } from "@legendapp/state/react";

import { Text } from "@/components/ui/text";
import { useLocale } from "@/hooks/use-locale";
import { budgetState, type Currency } from "@/modules/billing";
import { settings$ } from "@/stores/settings-store";

interface Props {
  chargesMinor: number;
  currency: Currency;
}

export function BudgetLine({ chargesMinor, currency }: Props) {
  const locale = useLocale();
  const budget = useValue(settings$.budgetMinor);
  if (budget === null) return null;
  const state = budgetState(chargesMinor, budget);
  if (state === "fine") return null;
  const budgetText = locale.money(budget, currency);

  return state === "over" ? (
    <Text variant="strong" tone="due">
      {locale.s.stats.over(locale.money(chargesMinor - budget, currency), budgetText)}
    </Text>
  ) : (
    <Text tone="muted">{locale.s.stats.near(locale.percent(chargesMinor / budget), budgetText)}</Text>
  );
}
