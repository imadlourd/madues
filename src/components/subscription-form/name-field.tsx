import { useValue } from "@legendapp/state/react";

import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";

export function NameField() {
  const { s } = useLocale();
  const { form$ } = useSubscriptionForm();
  const name = useValue(form$.name);
  return (
    <TextInput
      label={s.form.name}
      value={name}
      onChangeText={text => {
        form$.name.set(text);
      }}
      autoCapitalize="words"
      returnKeyType="next"
    />
  );
}
