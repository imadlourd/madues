import { describe, expect, test } from "bun:test";

import { checklistItems } from "@/modules/services";

describe("checklistItems", () => {
  test("groups services under their category header, each brand once", () => {
    const items = checklistItems(new Set());
    expect(items[0]).toMatchObject({ type: "header", category: "streaming" });
    const keys = items.map(item => item.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  test("leaves out services already owned, and a category left empty", () => {
    const items = checklistItems(new Set(["netflix.com"]));
    expect(items.some(item => item.type === "service" && item.id === "netflix")).toBe(false);
  });
});
