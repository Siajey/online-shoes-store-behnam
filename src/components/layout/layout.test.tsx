import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { MobileNav } from "./mobile-nav";

describe("SiteHeader", () => {
  const out = renderToStaticMarkup(<SiteHeader />);
  it("نام برند و ناوبری اصلی را دارد", () => {
    expect(out).toContain(siteConfig.name);
    expect(out).toContain('aria-label="ناوبری اصلی"');
    expect(out).toContain("محصولات");
  });
  it("جستجو فرم GET با نقش search است", () => {
    expect(out).toContain('role="search"');
    expect(out).toContain('action="/products"');
    expect(out).toContain('name="q"');
  });
  it("لینک سبد خرید با برچسب ساده (پیش از خواندن حافظه) وجود دارد", () => {
    expect(out).toContain('aria-label="سبد خرید"');
    expect(out).toContain('href="/cart"');
  });
});

describe("SiteFooter", () => {
  const out = renderToStaticMarkup(<SiteFooter />);
  it("توضیح برند، گروه‌ها و حق نشر را دارد", () => {
    expect(out).toContain(siteConfig.description);
    expect(out).toContain("پشتیبانی");
    expect(out).toContain(`© ${siteConfig.copyrightYear}`);
  });
  it("شماره‌ی تماس پر است، پس بخش تماس نمایش داده می‌شود", () => {
    expect(out).toContain("تماس با ما");
    expect(out).toContain(siteConfig.contact.phone);
  });
  it("لینک تلگرام و اینستاگرام با آیکون و برچسب دارد", () => {
    expect(out).toContain('aria-label="تلگرام"');
    expect(out).toContain('aria-label="اینستاگرام"');
    expect(out).toContain(`href="${siteConfig.contact.instagram}"`);
    expect((out.match(/<svg/g) ?? []).length).toBeGreaterThanOrEqual(2);
  });
  it("نام آژانس چشمک می‌زند", () => {
    expect(out).toContain("آژانس خدمات دیجیتال روشنا");
    expect(out).toContain("animate-blink");
  });
  it("لوگوی فوتر بزرگ‌تر از هدر است", () => {
    expect(out).toContain("lg:size-20");
  });
  it("بخش توسعه‌دهنده با لینک تلگرام دارد", () => {
    expect(out).toContain("توسعه زیرساخت و برنامه‌نویسی:");
    expect(out).toContain(`href="${siteConfig.contact.telegram}"`);
  });
  it("توضیح برند علامت ؛ و ضمانت اصالت ندارد", () => {
    expect(siteConfig.description).not.toContain("؛");
    expect(siteConfig.description).not.toContain("ضمانت اصالت");
    expect(siteConfig.description).toContain("تنوع بالا در سلایق مختلف");
  });
  it("فقط نمادهایی که عکس دارند نشان داده می‌شوند", () => {
    for (const badge of siteConfig.trustBadges) {
      if (badge.image) expect(out).toContain(`alt="${badge.label}"`);
      else expect(out).not.toContain(badge.label);
    }
  });
});

describe("MobileNav", () => {
  const out = renderToStaticMarkup(<MobileNav />);
  it("پنج مقصد و دکمه‌ی سبد را دارد", () => {
    expect(out).toContain('aria-label="خانه"');
    expect(out).toContain('aria-label="سبد خرید"');
    expect(out).toContain('aria-label="حساب کاربری"');
  });
  it("فقط از ویژگی‌های منطقی استفاده می‌کند", () => {
    expect(out).not.toMatch(/class="[^"]*(\s|")(ml|mr|pl|pr|left|right)-/);
  });
});
