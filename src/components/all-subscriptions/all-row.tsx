import { PaymentRow } from "@/components/home/payment-row";
import { useLocale } from "@/hooks/use-locale";
import { usePaymentText } from "@/hooks/use-payment-text";
import { useSubscription } from "@/hooks/use-store-values";
import { paymentAmount } from "@/modules/billing";

export function AllRow({ id }: { id: string }) {
  const locale = useLocale();
  const textOf = usePaymentText();
  const sub = useSubscription(id);
  if (sub === undefined) return null;

  const date = sub.nextPaymentDate;
  const text = textOf(sub, date, paymentAmount(sub, date));
  const when = locale.shortDate(date);

  return (
    <PaymentRow
      id={sub.id}
      name={sub.name}
      domain={sub.domain}
      when={sub.trialEndDate === null ? when : locale.s.extra.trialEndsOn(when)}
      amount={text.amount}
      shareNote={text.shareNote}
      rise={text.rise}
      payment={sub.payment?.kind ?? null}
      first
    />
  );
}
