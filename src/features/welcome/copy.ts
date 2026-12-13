export const welcomeCopy = {
  title: "سفر خرید کفش‌هات رو از اینجا شروع کن",
  text: "مجموعه‌ای شیک، مدرن و متنوع برای هر سلیقه",
  start: "شروع کنید",
  /** عکس کفش (فایل داخل public). برای عوض کردن، فقط همین فایل را جایگزین کنید. */
  shoeImage: "/brand/welcome-shoe.png",
  skip: "فعلاً رد می‌شوم",
  lead: "کفش مخصوص",
  /** کلمه‌ی آخر جمله هر چند ثانیه عوض می‌شود. */
  words: ["دویدن", "پیاده‌روی", "باشگاه", "هر روزت"],
  interestTitle: "امروز دنبال چه کفشی هستی؟",
  /** هر مورد به صفحه‌ی همان دسته‌بندی می‌رود (slug دسته‌ی واقعی فروشگاه). */
  interests: [
    { label: "کفش دویدن", slug: "running-shoes" },
    { label: "کفش باشگاه", slug: "training-shoes" },
    { label: "کفش پیاده‌روی", slug: "walking-shoes" },
    { label: "کفش روزمره", slug: "casual-shoes" },
    { label: "پوتین کوهنوردی", slug: "hiking-boots" },
    { label: "کفش طبیعت‌گردی", slug: "trekking-shoes" },
    { label: "دویدن در طبیعت", slug: "trail-running-shoes" },
    { label: "کفش ضدآب", slug: "waterproof-gore-tex-shoes" },
  ],
  badges: ["ارسال سریع", "خرید راحت", "تنوع در سلیقه ها"],
} as const;
