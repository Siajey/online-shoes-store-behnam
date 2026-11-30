import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { taxonomyCopy as t } from "../copy";
import { ImageField, type ImageSlot } from "./image-field";

const noop = () => {};
const slot = (over: Partial<ImageSlot> = {}): ImageSlot => ({
  currentUrl: null,
  removed: false,
  pending: null,
  problem: null,
  onPick: noop,
  onClear: noop,
  onRemove: noop,
  onUndoRemove: noop,
  ...over,
});
const html = (s: ImageSlot, kind: "category" | "brand_logo" = "category") =>
  renderToStaticMarkup(<ImageField kind={kind} slot={s} />);

describe("ImageField", () => {
  it("بدون تصویر: پیام و بدون دکمه‌ی حذف", () => {
    const out = html(slot());
    expect(out).toContain(t.images.none);
    expect(out).not.toContain(t.images.remove);
    expect(out).toContain('accept="image/jpeg,image/png,image/webp"');
  });
  it("تصویر فعلی: پیش‌نمایش و حذف", () => {
    const out = html(slot({ currentUrl: "https://cdn.test/a.webp" }));
    expect(out).toContain('src="https://cdn.test/a.webp"');
    expect(out).toContain(t.images.remove);
  });
  it("علامت‌گذاری برای حذف: پیام و بازگرداندن", () => {
    const out = html(slot({ currentUrl: "https://cdn.test/a.webp", removed: true }));
    expect(out).toContain(t.images.removedNote);
    expect(out).toContain(t.images.undo);
    expect(out).not.toContain('src="https://cdn.test/a.webp"');
  });
  it("انتخاب جدید جای تصویر فعلی را در پیش‌نمایش می‌گیرد", () => {
    const out = html(
      slot({
        currentUrl: "https://cdn.test/a.webp",
        pending: { name: "n.png", previewUrl: "blob:n" },
      }),
    );
    expect(out).toContain('src="blob:n"');
    expect(out).not.toContain('src="https://cdn.test/a.webp"');
    expect(out).toContain(t.images.clear);
  });
  it("لوگو فقط png و webp می‌پذیرد و خطا نمایش داده می‌شود", () => {
    const out = html(slot({ problem: t.images.problems.size }), "brand_logo");
    expect(out).toContain('accept="image/png,image/webp"');
    expect(out).toContain(t.images.problems.size);
  });
});
