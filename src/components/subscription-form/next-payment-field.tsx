import { useValue } from "@legendapp/state/react";

import { DateField } from "@/components/subscription-form/date-field";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";

export function NextPaymentField() {
  const { form$ } = useSubscriptionForm();
  const trial = useValue(form$.trial);
  if (trial) return null;
  return (
    <>
      <DateField field="nextPaymentDate" />
      <DateField field="startDate" />
    </>
  );
}
