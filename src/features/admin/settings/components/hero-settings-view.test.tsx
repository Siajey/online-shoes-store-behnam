import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { adminSettingsCopy as t } from "../copy";
import type { SlideDraft } from "../types";
import { emptyDraft } from "../validation";
import { HeroSettingsView, type HeroSettingsViewProps } from "./hero-settings-view";

const noop = () => {};
const slide = (n: number, over: Partial<SlideDraft> = {}): SlideDraft => ({
  ...emptyDraft(`u${n}`),
  imageKey: `k${n}`,
  imageUrl: `https://cdn.test/${n}.webp`,
  title: `عنوان ${n}`,
  ...over,
});
const props = (over: Partial<HeroSettingsViewProps> = {}): HeroSettingsViewProps => ({
  slides: [slide(1), slide(2), slide(3)],
  errors: [],
  fileErrors: {},
  countError: null,
  message: null,
  canSave: true,
  saving: false,
  resetting: false,
  hasSaved: true,
  confirmingReset: false,
  onField: noop,
  onPickFile: noop,
  onRemove: noop,
  onMove: noop,
  onAdd: noop,
  onSave: noop,
  onAskReset: noop,
  onAbortReset: noop,
  onConfirmReset: noop,
  ...over,
});
const html = (over: Partial<HeroSettingsViewProps> = {}) =>
  renderToStaticMarkup(<HeroSettingsView {...props(over)} />);

describe("HeroSettingsView", () => {
  it("اسلایدها را با تصویر، عنوان و شماره نشان می‌دهد", () => {
    const out = html();
    expect(out).toContain(t.slideLabel(1));
    expect(out).toContain(t.slideLabel(3));
    expect(out).toContain('src="https://cdn.test/2.webp"');
    expect(out).toContain('value="عنوان 2"');
    expect(out).toContain('accept="image/jpeg,image/png,image/webp"');
  });
  it("بدون اسلاید: پیام خالی و بدون دکمه‌ی انتقال", () => {
    const out = html({ slides: [], hasSaved: false });
    expect(out).toContain(t.empty);
    expect(out).not.toContain(t.moveUp);
    expect(out).not.toContain(t.reset);
  });
  it("پیش‌نمایش فایل انتخاب‌شده جای تصویر فعلی را می‌گیرد", () => {
    const out = html({
      slides: [slide(1, { previewUrl: "blob:new", file: new File(["x"], "a.png") })],
    });
    expect(out).toContain('src="blob:new"');
    expect(out).toContain(t.pendingImage);
    expect(out).not.toContain("https://cdn.test/1.webp");
  });
  it("افزودن در سقف ۱۰ غیرفعال است", () => {
    const ten = Array.from({ length: 10 }, (_, i) => slide(i + 1));
    const out = html({ slides: ten });
    expect(out).toMatch(/<button[^>]*disabled[^>]*>\s*افزودن اسلاید/);
    expect(html()).not.toMatch(/<button[^>]*disabled=""[^>]*>\s*افزودن اسلاید/);
  });
  it("اولین اسلاید بالا و آخرین پایین ندارد", () => {
    const out = html({ slides: [slide(1), slide(2), slide(3)] });
    expect(out.match(/disabled=""[^>]*>\s*انتقال به بالا/g)).toHaveLength(1);
    expect(out.match(/disabled=""[^>]*>\s*انتقال به پایین/g)).toHaveLength(1);
  });
  it("خطاهای فیلد، فایل و تعداد", () => {
    const out = html({
      errors: [{ title: "required", ctaHref: "href" }, { image: "required" }],
      fileErrors: { u1: t.errors.fileType },
      countError: t.countErrors.min,
    });
    expect(out).toContain(t.fieldErrors.required);
    expect(out).toContain(t.fieldErrors.href);
    expect(out).toContain(t.fieldErrors.imageRequired);
    expect(out).toContain(t.errors.fileType);
    expect(out).toContain(t.countErrors.min);
  });
  it("ذخیره غیرفعال بدون تغییر؛ در حال ذخیره متن عوض می‌شود", () => {
    expect(html({ canSave: false })).toMatch(/<button[^>]*disabled=""[^>]*>\s*ذخیره‌ی اسلایدها/);
    expect(html({ saving: true })).toContain(t.saving);
  });
  it("بازگشت به پیش‌فرض: دکمه و تأیید", () => {
    expect(html()).toContain(t.reset);
    const out = html({ confirmingReset: true });
    expect(out).toContain(t.resetConfirm);
    expect(out).toContain(t.resetYes);
  });
  it("پیام موفق و خطا", () => {
    expect(html({ message: { tone: "ok", text: t.saved } })).toContain(t.saved);
    expect(html({ message: { tone: "error", text: "خطا" } })).toContain('role="alert"');
  });
});
