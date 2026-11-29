import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Review } from "../types";
import { ProductRating } from "./product-rating";
import { RatingStars } from "./rating-stars";
import { ReviewForm } from "./review-form";
import { ReviewList } from "./review-list";
import { ReviewSummaryView } from "./review-summary";

const review: Review = {
  id: "1",
  rating: 4,
  comment: "کیفیت و سایز عالی بود.",
  authorName: "سارا م.",
  verifiedPurchase: true,
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z",
  reply: null,
};

describe("RatingStars", () => {
  it("برچسب فارسی و تعداد ستاره‌ی پر", () => {
    const out = renderToStaticMarkup(<RatingStars value={3.6} />);
    expect(out).toContain("امتیاز ۳.۶ از ۵");
    expect(out.match(/fill="currentColor"/g)).toHaveLength(4);
  });
});

describe("ReviewSummaryView", () => {
  it("میانگین، تعداد و پنج ردیف", () => {
    const out = renderToStaticMarkup(
      <ReviewSummaryView
        summary={{ count: 4, average: 4.5, distribution: { 1: 0, 2: 0, 3: 0, 4: 2, 5: 2 } }}
      />,
    );
    expect(out).toContain("۴.۵");
    expect(out).toContain("بر اساس ۴ نظر");
    expect(out).toContain("width:50%");
  });
});

describe("ReviewList", () => {
  it("نویسنده، متن، تاریخ و نشان خریدار", () => {
    const out = renderToStaticMarkup(<ReviewList reviews={[review]} />);
    expect(out).toContain("سارا م.");
    expect(out).toContain("کیفیت و سایز عالی بود.");
    expect(out).toContain("خریدار این کالا");
    expect(out).toContain('dateTime="2026-10-01T00:00:00.000Z"');
    expect(out).not.toContain("پاسخ فروشگاه");
  });

  it("بدون نام «کاربر» و بدون متن، بخش متن نمی‌آید", () => {
    const out = renderToStaticMarkup(
      <ReviewList reviews={[{ ...review, authorName: null, comment: null }]} />,
    );
    expect(out).toContain("کاربر");
    expect(out).not.toContain("leading-8");
  });

  it("پاسخ فروشگاه نمایش داده می‌شود", () => {
    const out = renderToStaticMarkup(
      <ReviewList
        reviews={[
          { ...review, reply: { text: "ممنون از نظرتان", repliedAt: "2026-10-02T00:00:00.000Z" } },
        ]}
      />,
    );
    expect(out).toContain("پاسخ فروشگاه");
    expect(out).toContain("ممنون از نظرتان");
  });
});

describe("ReviewForm", () => {
  it("پنج ستاره، متن، نام نمایشی و دکمه‌ها", () => {
    const out = renderToStaticMarkup(
      <ReviewForm onSubmit={async () => ({ ok: true })} onCancel={() => {}} />,
    );
    expect(out.match(/role="radio"/g)).toHaveLength(5);
    expect(out).toContain("<textarea");
    expect(out).toContain("نام نمایشی");
    expect(out).toContain("ثبت نظر");
    expect(out).toContain("انصراف");
  });

  it("حالت ویرایش مقدار اولیه و برچسب ذخیره را دارد", () => {
    const out = renderToStaticMarkup(
      <ReviewForm
        title="ویرایش نظر شما"
        submitLabel="ذخیره‌ی تغییرات"
        initial={{ rating: 4, comment: "متن قبلی", displayName: "علی" }}
        onSubmit={async () => ({ ok: true })}
      />,
    );
    expect(out).toContain("متن قبلی");
    expect(out).toContain("ذخیره‌ی تغییرات");
    expect(out.match(/aria-checked="true"/g)).toHaveLength(1);
  });
});

describe("ProductRating", () => {
  it("با نظر، میانگین و تعداد را از meta می‌گیرد", () => {
    const out = renderToStaticMarkup(<ProductRating rating={{ average: 4.5, count: 24 }} />);
    expect(out).toContain("۴.۵");
    expect(out).toContain("۲۴ نظر");
    expect(out).toContain('href="#reviews"');
  });

  it("بدون نظر یا بدون rating پیام «هنوز نظری ثبت نشده» می‌آید", () => {
    expect(renderToStaticMarkup(<ProductRating rating={{ average: 0, count: 0 }} />)).toContain(
      "هنوز نظری ثبت نشده است",
    );
    expect(renderToStaticMarkup(<ProductRating />)).toContain("هنوز نظری ثبت نشده است");
  });
});
