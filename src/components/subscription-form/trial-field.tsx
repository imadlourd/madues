import { DateField } from "@/components/subscription-form/date-field";
import { SwitchRow } from "@/components/ui/switch-row";
import { useLocale } from "@/hooks/use-locale";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";

export function TrialField() {
  const { s } = useLocale();
  const { form$ } = useSubscriptionForm();

  return (
    <SwitchRow title={s.extra.trial} value$={form$.trial}>
      <DateField field="trialEndDate" />
    </SwitchRow>
  );
}
