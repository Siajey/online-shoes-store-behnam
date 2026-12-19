/** همه‌ی مقدارهای وابسته به برند فقط اینجا باشد تا در پروژه‌ی بعدی فقط همین فایل عوض شود. */
export const siteConfig = {
  name: "کفش بهنام",
  description: "فروشگاه آنلاین کفش، خرید آسان، ارسال سریع، تنوع بالا در سلایق مختلف",
  /** آدرس عمومی سایت برای sitemap و پیش‌نمایش لینک. در استقرار با NEXT_PUBLIC_SITE_URL مقدار بدهید. */
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001",
  locale: "fa-IR",
  currency: { unit: "تومان" as const },
  /** سال شمسی برای فوتر. ثابت نوشته می‌شود تا صفحه‌ها بدون زمان جاری ایستا بمانند. */
  copyrightYear: "۱۴۰۵",
  /** هر مورد که خالی باشد، در فوتر نمایش داده نمی‌شود. */
  contact: {
    phone: "09146363803",
    email: "",
    address: "آذربایجان غربی - شهرستان مهاباد - مهاباد مال - طبقه ی زیر زمین - غرفه A63",
    telegram: "https://t.me/SiavashMohammadjani",
    instagram: "https://www.instagram.com/behnam_shoes_/",
  },
  /**
   * نمادهای اعتماد پایین فوتر. وقتی image پر شود نماد نشان داده می‌شود و وقتی href هم پر شود، با کلیک به صفحه‌ی همان نماد می‌رود.
   * عکس‌ها داخل public/trust قرار می‌گیرند؛ مثلاً image: "/trust/enamad.webp".
   */
  trustBadges: [
    { id: "enamad", label: "نماد اعتماد الکترونیکی (اینماد)", image: "", href: "" },
    { id: "zibal", label: "درگاه پرداخت زیبال", image: "/trust/zibal.svg", href: "" },
  ] as { id: string; label: string; image: string; href: string }[],
  /**
   * قوانین فروشگاه که در صفحه‌های اطلاعاتی نمایش داده می‌شوند.
   * ☐ مالک فروشگاه باید مقدارها را تأیید کند (مهلت بازگشت کالا به روز؛ ۲ روز یعنی ۴۸ ساعت).
   */
  policies: {
    returnWindowDays: 2,
  },
} as const;
