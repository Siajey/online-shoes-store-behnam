/**
 * متن‌های صفحه‌ی اصلی.
 * ⚠ این متن‌ها پیشنهاد موقت‌اند. به‌خصوص «مزیت‌ها» ادعای فروشگاه‌اند:
 * فقط مواردی بماند که واقعاً درست است و بقیه حذف یا اصلاح شود.
 */
export const landingCopy = {
  heroTag: "کلکسیون پاییز ۱۴۰۵",
  heroTitle: "قدم‌هایت را سبک‌تر و شیک‌تر بردار",
  heroText: "کتانی و کفش روزمره، ورزشی و رسمی؛ انتخاب آسان، پرداخت امن و ارسال به سراسر کشور.",
  heroCta: "مشاهده‌ی محصولات",
  heroSecondaryCta: "دسته‌بندی‌ها",
  categoriesTitle: "دسته‌بندی‌ها",
  productsTitle: "محصولات",
  viewAll: "مشاهده‌ی همه",
  offerTitle: "ارزان‌ترین‌ها را ببین",
  offerText: "محصولات را از کم‌قیمت‌ترین به گران‌ترین مرتب کن و انتخاب مناسب بودجه‌ات را پیدا کن.",
  offerCta: "مشاهده‌ی ارزان‌ترین‌ها",
  newsletterTitle: "از تازه‌ها باخبر شو",
  newsletterText: "ایمیلت را بنویس تا خبر محصولات جدید را برایت بفرستیم.",
  newsletterLabel: "ایمیل",
  newsletterCta: "عضویت در خبرنامه",
  newsletterInvalid: "ایمیل را درست وارد کن",
  newsletterSoon: "ثبت خبرنامه هنوز فعال نشده است؛ به‌زودی راه‌اندازی می‌شود.",
  reviewsTitle: "نظر مشتریان",
  reviewsVerified: "خریدار این کالا",
  reviewsAnonymous: "کاربر",
  reviewsAbout: (name: string) => `درباره‌ی ${name}`,
  benefits: [
    { id: "shipping", title: "ارسال سریع", text: "ارسال به سراسر کشور" },
    { id: "returns", title: "بازگشت کالا", text: "طبق رویه‌ی بازگشت فروشگاه" },
    { id: "payment", title: "پرداخت امن", text: "از طریق درگاه معتبر بانکی" },
    { id: "authentic", title: "ضمانت اصالت", text: "کالای اصل و سالم" },
  ],
} as const;
