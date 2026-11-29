/** امتیاز عدد صحیح ۱ تا ۵ */
export type Rating = 1 | 2 | 3 | 4 | 5;

export type ReviewReply = { text: string; repliedAt: string };

/** مدل داخلی نظر. UI فقط با همین کار می‌کند و از شکل API خبر ندارد. */
export type Review = {
  id: string;
  rating: Rating;
  comment: string | null;
  /** نام نمایشی که نویسنده داده؛ خالی یعنی ناشناس */
  authorName: string | null;
  /** خریدار همین کالا (سرور تعیین می‌کند) */
  verifiedPurchase: boolean;
  /** ISO 8601 */
  createdAt: string;
  updatedAt: string;
  /** پاسخ فروشگاه */
  reply: ReviewReply | null;
};

export type ReviewSummary = {
  count: number;
  /** میانگین با یک رقم اعشار؛ بدون نظر ۰ */
  average: number;
  distribution: Readonly<Record<Rating, number>>;
};

export type ReviewsPage = {
  summary: ReviewSummary;
  items: Review[];
  nextCursor: string | null;
};

/** وضعیت کاربر وارد‌شده برای یک کالا: می‌تواند نظر بدهد یا قبلاً داده است. */
export type MyReviewState = { canReview: boolean; review: Review | null };

/** بدنه‌ی ثبت و ویرایش. در ویرایش null یعنی پاک کردن فیلد. */
export type ReviewInput = {
  rating: Rating;
  comment?: string | null;
  displayName?: string | null;
};
