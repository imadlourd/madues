import { useValue } from "@legendapp/state/react";
import { StyleSheet } from "react-native-unistyles";

import { TextInput } from "@/components/ui/text-input";
import { useLocale } from "@/hooks/use-locale";
import { useSubscriptionForm } from "@/hooks/use-subscription-form";

export function NoteField() {
  const { s } = useLocale();
  const { form$ } = useSubscriptionForm();
  const note = useValue(form$.note);
  return (
    <TextInput
      label={s.form.note}
      value={note}
      onChangeText={text => {
        form$.note.set(text);
      }}
      placeholder={s.form.notePlaceholder}
      multiline
      style={styles.note}
    />
  );
}

const NOTE_HEIGHT = 88;

const styles = StyleSheet.create({
  note: { minHeight: NOTE_HEIGHT, textAlignVertical: "top" },
});
