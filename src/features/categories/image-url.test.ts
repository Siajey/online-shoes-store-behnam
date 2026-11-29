import { describe, expect, it } from "vitest";
import { toCategory } from "./mappers";

describe("تصویر دسته", () => {
  it("imageUrl جدید را می‌خواند و image قدیمی را هم می‌پذیرد", () => {
    expect(
      toCategory({ id: "1", name: "a", slug: "a", imageUrl: "https://x/a.webp" }).imageUrl,
    ).toBe("https://x/a.webp");
    expect(
      toCategory({ id: "1", name: "a", slug: "a", image: "https://x/old.webp" }).imageUrl,
    ).toBe("https://x/old.webp");
    expect(toCategory({ id: "1", name: "a", slug: "a", imageUrl: null }).imageUrl).toBeUndefined();
  });
});
