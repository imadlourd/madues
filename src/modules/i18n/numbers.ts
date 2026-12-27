import { MINOR_PER_MAJOR, type Currency } from "@/modules/billing";

export type Language = "en" | "fr" | "ar";

export type DigitStyle = "western" | "eastern";

const SEPARATORS: Record<Language, { group: string; decimal: string }> = {
  en: { group: ",", decimal: "." },
  fr: { group: "\u202F", decimal: "," },
  ar: { group: ",", decimal: "." },
};

const EASTERN_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_GROUP = "٬";
const EASTERN_DECIMAL = "٫";

export const toEasternDigits = (text: string) =>
  text.replaceAll(/\d/g, digit => EASTERN_DIGITS[Number(digit)] ?? digit);

export const localiseDigits = (text: string, digits: DigitStyle) =>
  digits === "eastern" ? toEasternDigits(text) : text;

const GROUP_SIZE = 3;

export const formatMinor = (amountMinor: number, language: Language, digits: DigitStyle) => {
  const negative = amountMinor < 0;
  const absolute = Math.abs(Math.round(amountMinor));
  const whole = String(Math.floor(absolute / MINOR_PER_MAJOR));
  const cents = String(absolute % MINOR_PER_MAJOR).padStart(2, "0");
  const eastern = language === "ar" && digits === "eastern";
  const { group, decimal } = eastern ? { group: EASTERN_GROUP, decimal: EASTERN_DECIMAL } : SEPARATORS[language];

  let grouped = "";
  for (let end = whole.length; end > 0; end -= GROUP_SIZE) {
    const start = Math.max(0, end - GROUP_SIZE);
    grouped = whole.slice(start, end) + (grouped === "" ? "" : group + grouped);
  }

  const text = `${negative ? "-" : ""}${grouped}${decimal}${cents}`;
  return eastern ? toEasternDigits(text) : text;
};

const ARABIC_CURRENCY: Record<Currency, string> = { MAD: "د.م.", EUR: "€", USD: "$" };

export const currencyLabel = (currency: Currency, language: Language) =>
  language === "ar" ? ARABIC_CURRENCY[currency] : currency;

export const formatMoney = (amountMinor: number, currency: Currency, language: Language, digits: DigitStyle) =>
  `${formatMinor(amountMinor, language, digits)} ${currencyLabel(currency, language)}`;

export const DIGIT_OPTIONS: readonly { value: DigitStyle; label: string }[] = [
  { value: "western", label: "123" },
  { value: "eastern", label: "١٢٣" },
];
