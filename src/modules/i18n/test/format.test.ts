import { describe, expect, test } from "bun:test";

import { formatMinor, formatMoney, makeLocale } from "@/modules/i18n";

describe("makeLocale", () => {
  test("dates are written in the chosen language", () => {
    expect(makeLocale("en", "western").shortDate("2026-12-26")).toBe("Sat 26 Dec");
    expect(makeLocale("fr", "western").longDate("2026-12-28")).toBe("lundi 28 décembre 2026");
  });

  test("Eastern digits apply only to Arabic", () => {
    expect(makeLocale("ar", "eastern").time(9, 5)).toBe("٠٩:٠٥");
    expect(makeLocale("fr", "eastern").num(12)).toBe("12");
  });

  test("Arabic counts use the dual and plural forms", () => {
    const { s, num } = makeLocale("ar", "western");
    expect(s.form.cycle(1, num(1), "month")).toBe("كل شهر");
    expect(s.form.cycle(2, num(2), "month")).toBe("كل شهرين");
    expect(s.form.cycle(3, num(3), "month")).toBe("كل 3 أشهر");
  });
});

describe("amounts", () => {
  test("each language writes the number its own way", () => {
    expect(formatMinor(123_456_789, "en", "western")).toBe("1,234,567.89");
    expect(formatMinor(123_456_789, "fr", "western")).toBe("1\u202F234\u202F567,89");
    expect(formatMinor(123_456_789, "ar", "eastern")).toBe("١٬٢٣٤٬٥٦٧٫٨٩");
    expect(formatMinor(5, "en", "western")).toBe("0.05");
  });

  test("Arabic with Western digits keeps them", () => {
    expect(formatMoney(18_600, "MAD", "ar", "western")).toBe("186.00 د.م.");
  });
});
