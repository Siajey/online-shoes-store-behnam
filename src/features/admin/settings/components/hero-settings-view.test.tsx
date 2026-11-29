import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { adminSettingsCopy as t } from "../copy";
import { HeroSettingsView, type HeroSettingsViewProps } from "./hero-settings-view";

const noop = () => {};
const base: HeroSettingsViewProps = {
  hero: { imageKey: null, imageUrl: null, altText: null },
  altText: "",
  pending: null,
  fileError: null,
  altError: null,
  message: null,
  canSave: false,
  saving: false,
  removing: false,
  confirmingRemove: false,
  onAltChange: noop,
  onPickFile: noop,
  onClearFile: noop,
  onSave: noop,
  onAskRemove: noop,
  onAbortRemove: noop,
  onConfirmRemove: noop,
};
const html = (over: Partial<HeroSettingsViewProps> = {}) =>
  renderToStaticMarkup(<HeroSettingsView {...base} {...over} />);

describe("HeroSettingsView", () => {
  it("بدون تصویر پیام پیش‌فرض و بدون دکمه‌ی حذف", () => {
    const out = html();
    expect(out).toContain(t.none);
    expect(out).not.toContain(t.remove);
    expect(out).toContain('accept="image/jpeg,image/png,image/webp"');
  });

  it("با تصویر، پیش‌نمایش و دکمه‌ی حذف دیده می‌شود", () => {
    const out = html({
      hero: { imageKey: "k", imageUrl: "https://cdn.test/a.webp", altText: "x" },
    });
    expect(out).toContain('src="https://cdn.test/a.webp"');
    expect(out).toContain(t.remove);
  });

  it("تا تغییری نباشد دکمه‌ی ذخیره غیرفعال است", () => {
    expect(html()).toMatch(/disabled=""[^>]*>ذخیره|>ذخیره<\/button>/);
    expect(html({ canSave: true })).not.toMatch(/<button[^>]*disabled=""[^>]*>ذخیره/);
  });

  it("تصویر انتخاب‌شده و خطای فایل نمایش داده می‌شود", () => {
    const out = html({
      pending: { name: "new.webp", previewUrl: "blob:x" },
      fileError: t.errors.fileSize,
    });
    expect(out).toContain('src="blob:x"');
    expect(out).toContain("new.webp");
    expect(out).toContain(t.errors.fileSize);
  });

  it("تأیید حذف و پیام خطا", () => {
    const out = html({
      hero: { imageKey: "k", imageUrl: "https://cdn.test/a.webp", altText: null },
      confirmingRemove: true,
      message: { tone: "error", text: "ناموفق" },
    });
    expect(out).toContain(t.removeConfirm);
    expect(out).toContain('role="alert"');
    expect(out).toContain("ناموفق");
  });
});
