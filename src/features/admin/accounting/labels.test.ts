import { describe, expect, it } from "vitest";
import {
  ageText,
  ageVariant,
  auditEventLabel,
  describeChange,
  formatDateTime,
  jobTypeLabel,
  pageCount,
} from "./labels";
import type { SyncChange } from "./types";

describe("ageText", () => {
  it("ثانیه، دقیقه، ساعت و روز", () => {
    expect(ageText(10)).toBe("چند ثانیه پیش");
    expect(ageText(300)).toBe("۵ دقیقه پیش");
    expect(ageText(7200)).toBe("۲ ساعت پیش");
    expect(ageText(3 * 86_400)).toBe("۳ روز پیش");
  });
  it("null و مقدار نامعتبر «—»", () => {
    expect(ageText(null)).toBe("—");
    expect(ageText(-5)).toBe("—");
  });
  it("بیش از یک روز هشدار می‌گیرد", () => {
    expect(ageVariant(60)).toBe("success");
    expect(ageVariant(90_000)).toBe("warning");
    expect(ageVariant(null)).toBe("neutral");
  });
});

describe("formatDateTime", () => {
  it("مقدار خالی یا خراب «—» می‌شود", () => {
    expect(formatDateTime(null)).toBe("—");
    expect(formatDateTime("نه تاریخ")).toBe("—");
    expect(formatDateTime("2026-12-09T09:00:00.000Z")).not.toBe("—");
  });
});

describe("برچسب‌ها", () => {
  it("نوع کار و رویداد ناشناخته همان متن خام است", () => {
    expect(jobTypeLabel("invoice.create")).toBe("ثبت فاکتور");
    expect(jobTypeLabel("future.job")).toBe("future.job");
    expect(auditEventLabel("provider.down")).toBe("سرویس حسابداری پاسخ نمی‌دهد");
    expect(auditEventLabel("x.y")).toBe("x.y");
  });
  it("تعداد صفحه حداقل یک است", () => {
    expect(pageCount(0, 20)).toBe(1);
    expect(pageCount(41, 20)).toBe(3);
  });
});

describe("describeChange", () => {
  const snap = (over = {}) => ({ price: 10000, stock: 5, isActive: true, title: "الف", ...over });
  it("در به‌روزرسانی فقط فیلدهای تغییرکرده را می‌دهد", () => {
    const change: SyncChange = {
      externalId: "1",
      sku: "S",
      kind: "updated",
      before: snap(),
      after: snap({ price: 12000, stock: 8 }),
    };
    const rows = describeChange(change);
    expect(rows.map((r) => r.field)).toEqual(["price", "stock"]);
    expect(rows[0]).toEqual({ field: "price", from: "۱۰,۰۰۰", to: "۱۲,۰۰۰" });
  });
  it("در ایجاد همه‌ی فیلدهای بعد را نشان می‌دهد و before ندارد", () => {
    const rows = describeChange({
      externalId: "1",
      sku: "S",
      kind: "created",
      before: null,
      after: snap(),
    });
    expect(rows).toHaveLength(4);
    expect(rows.every((r) => r.from === undefined)).toBe(true);
  });
});
