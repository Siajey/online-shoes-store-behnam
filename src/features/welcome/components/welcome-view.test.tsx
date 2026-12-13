import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { welcomeCopy as t } from "../copy";
import { categoryHref } from "@/features/categories/routes";
import { WelcomeView } from "./welcome-view";

describe("WelcomeView", () => {
  const out = renderToStaticMarkup(<WelcomeView />);
  it("عنوان، توضیح و دکمه‌ی شروع که به خانه می‌رود", () => {
    expect(out).toContain("سفر خرید کفش‌هات رو از اینجا شروع کن");
    expect(out).toContain("مجموعه‌ای شیک، مدرن و متنوع برای هر سلیقه");
    expect(out).toMatch(/<a[^>]*href="\/"[^>]*>شروع کنید/);
  });
  it("نام برند نمایش داده می‌شود و فقط یک h1 دارد", () => {
    expect(out).toContain("کفش بهنام");
    expect(out.match(/<h1/g)?.length).toBe(1);
  });
  it("عکس کفش از فایل ثابت نمایش داده می‌شود", () => {
    expect(out).toContain(encodeURIComponent(t.shoeImage));
  });
  it("لوگوی فروشگاه جای نام متنی نشسته است", () => {
    expect(out).toContain("logo.jpg");
    expect(out).toMatch(/<img[^>]*alt="کفش بهنام"/);
  });
  it("چیدمان دسکتاپ: دو ستون و متن و کفش جدا", () => {
    expect(out).toContain("lg:grid-cols-2");
    expect(out).toContain("lg:order-1");
    expect(out).toContain("lg:order-2");
    expect(out).toContain("lg:max-w-6xl");
  });
  it("پس‌زمینه تمام‌عرض است و لوگو در دسکتاپ بزرگ‌تر", () => {
    expect(out).toMatch(/<main[^>]*class="[^"]*w-full overflow-hidden/);
    expect(out).toContain("lg:size-24");
  });
  it("لینک رد کردن به خانه می‌رود", () => {
    expect(out).toMatch(/<a[^>]*href="\/"[^>]*>فعلاً رد می‌شوم/);
  });
  it("جمله‌ی زنده با اولین کلمه نمایش داده می‌شود", () => {
    expect(out).toContain(t.lead);
    expect(out).toContain(t.words[0]);
  });
  it("هر مورد به صفحه‌ی دسته‌بندی همان می‌رود", () => {
    for (const item of t.interests) {
      expect(out).toContain(`href="${categoryHref(item.slug)}"`);
      expect(out).toContain(item.label);
    }
  });
  it("تزئین‌ها برای صفحه‌خوان پنهان‌اند و فقط ویژگی‌های منطقی دارد", () => {
    expect(out).toContain('aria-hidden="true"');
    expect(out).not.toMatch(/class="[^"]*(\s|")(ml|mr|pl|pr|left|right)-/);
  });
  it("همه‌ی انیمیشن‌ها با کاهش حرکت خاموش می‌شوند", () => {
    expect(out).toContain("motion-reduce:animate-none");
  });
});
