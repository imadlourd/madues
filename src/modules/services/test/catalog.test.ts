import { describe, expect, test } from "bun:test";

import { POPULAR_SERVICES, initialOf, searchServices } from "@/modules/services";

describe("searchServices", () => {
  test("finds by any part of the name, ignoring case", () => {
    expect(searchServices("spo").map(s => s.name)).toEqual(["Spotify"]);
  });

  test("an empty search lists everything alphabetically", () => {
    const names = searchServices("  ").map(s => s.name);
    expect(names).toEqual(POPULAR_SERVICES.map(s => s.name).toSorted((a, b) => a.localeCompare(b)));
  });
});

describe("categories", () => {
  test("a category narrows the list, and each brand appears once", () => {
    const phones = searchServices("", "phone").map(s => s.name);
    expect(phones).toContain("Maroc Telecom");
    expect(phones).not.toContain("Netflix");
    expect(searchServices("orange").map(s => s.name)).toEqual(["Orange"]);
  });
});

describe("initialOf", () => {
  test("takes the first visible character, Arabic included", () => {
    expect(initialOf(" netflix")).toBe("N");
    expect(initialOf("نادي")).toBe("ن");
  });
});
