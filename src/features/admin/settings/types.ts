/** اسلاید ذخیره‌شده در سرور (نسخه‌ی ادمین، با imageKey). */
export type HeroSlideAdmin = {
  id: string;
  imageKey: string;
  imageUrl: string;
  altText: string | null;
  title: string;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
};

/** پیش‌نویس یک اسلاید در فرم: متن‌ها همیشه رشته‌اند و خالی یعنی «ندارد». */
export type SlideDraft = {
  /** شناسه‌ی محلی برای key و فایل؛ برای اسلاید ذخیره‌شده همان id سرور است. */
  uid: string;
  /** شناسه‌ی سرور؛ فقط برای اسلایدهای موجود */
  id?: string;
  imageKey: string | null;
  imageUrl: string | null;
  /** فایل انتخاب‌شده‌ی هنوز آپلودنشده */
  file: File | null;
  previewUrl: string | null;
  altText: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
};

/** بدنه‌ی هر اسلاید در PUT /admin/settings/hero (id فقط برای اسلاید موجود). */
export type SlideWrite = {
  id?: string;
  imageKey: string;
  altText: string | null;
  title: string;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
};

export type TextField = "altText" | "title" | "subtitle" | "ctaLabel" | "ctaHref";
