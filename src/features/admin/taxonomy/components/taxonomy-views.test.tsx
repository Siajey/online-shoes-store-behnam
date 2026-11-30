import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AdminBrand, AdminCategory } from "../types";
import { BrandForm, BrandList } from "./brand-views";
import { CategoryForm, CategoryList } from "./category-views";
import { toCategoryRows } from "../tree";
import type { ImageSlot } from "./image-field";

const noop = () => {};
const cats: AdminCategory[] = [
  {
    id: "a",
    name: "مردانه",
    slug: "men",
    parentId: null,
    sortOrder: 0,
    imageKey: null,
    imageUrl: null,
  },
  {
    id: "b",
    name: "اسپرت",
    slug: "sport",
    parentId: "a",
    sortOrder: 0,
    imageKey: null,
    imageUrl: null,
  },
];
const slot = (over: Partial<ImageSlot> = {}): ImageSlot => ({
  currentUrl: null,
  removed: false,
  pending: null,
  problem: null,
  onPick: noop,
  onClear: noop,
  onRemove: noop,
  onUndoRemove: noop,
  ...over,
});
const list = {
  confirmingId: null,
  busyId: null,
  onEdit: noop,
  onAskDelete: noop,
  onConfirmDelete: noop,
  onCancel: noop,
};

describe("CategoryList", () => {
  it("خالی و پر", () => {
    expect(renderToStaticMarkup(<CategoryList {...list} rows={[]} />)).toContain("هنوز دسته‌ای");
    const out = renderToStaticMarkup(<CategoryList {...list} rows={toCategoryRows(cats)} />);
    expect(out).toContain("مردانه");
    expect(out).toContain("اسپرت");
    expect(out).toContain("ویرایش");
  });
  it("تأیید حذف دومرحله‌ای", () => {
    const out = renderToStaticMarkup(
      <CategoryList {...list} confirmingId="a" rows={toCategoryRows(cats)} />,
    );
    expect(out).toContain("این دسته حذف شود؟");
    expect(out).toContain("بله، حذف شود");
  });
});

describe("CategoryForm", () => {
  const form = {
    values: { name: "", slug: "", parentId: "", sortOrder: "" },
    errors: {},
    pending: false,
    categories: cats,
    image: slot(),
    onChange: noop,
    onSubmit: noop,
    onCancel: noop,
  };
  it("هنگام ویرایش، خود دسته و زیردسته‌هایش گزینهٔ والد نیستند", () => {
    const out = renderToStaticMarkup(<CategoryForm {...form} editingId="a" />);
    expect(out).not.toContain(">مردانه<");
    expect(out).not.toContain("اسپرت</option>");
    const add = renderToStaticMarkup(<CategoryForm {...form} editingId={null} />);
    expect(add).toContain("مردانه</option>");
    expect(add).toContain("— اسپرت</option>");
  });
  it("خطاها نمایش داده می‌شوند", () => {
    const out = renderToStaticMarkup(
      <CategoryForm
        {...form}
        editingId={null}
        errors={{ name: "required", slug: "slug" }}
        formError="خطای سرور"
      />,
    );
    expect(out).toContain("این فیلد الزامی است.");
    expect(out).toContain("فقط حرف، عدد و خط تیره");
    expect(out).toContain("خطای سرور");
  });
  it("هنگام ذخیره دکمه غیرفعال است", () => {
    expect(renderToStaticMarkup(<CategoryForm {...form} editingId={null} pending />)).toContain(
      "در حال ذخیره",
    );
  });
});

describe("Brand views", () => {
  const brand = (over: Partial<AdminBrand> = {}): AdminBrand => ({
    id: "1",
    name: "نایک",
    slug: "nike",
    logoKey: null,
    logoUrl: null,
    imageKey: null,
    imageUrl: null,
    ...over,
  });
  const form = (over = {}) =>
    renderToStaticMarkup(
      <BrandForm
        editingId={null}
        values={{ name: "", slug: "" }}
        errors={{}}
        pending={false}
        logo={slot()}
        cover={slot()}
        onChange={noop}
        onSubmit={noop}
        onCancel={noop}
        {...over}
      />,
    );
  it("فهرست: خالی، نام و لوگو", () => {
    expect(renderToStaticMarkup(<BrandList {...list} brands={[]} />)).toContain("هنوز برندی");
    expect(renderToStaticMarkup(<BrandList {...list} brands={[brand()]} />)).toContain("نایک");
    expect(
      renderToStaticMarkup(
        <BrandList {...list} brands={[brand({ logoUrl: "https://cdn.test/l.png" })]} />,
      ),
    ).toContain('src="https://cdn.test/l.png"');
  });
  it("فرم: دو فیلد تصویر و خطا", () => {
    const out = form({ errors: { name: "tooLong" } });
    expect(out).toContain("لوگوی برند");
    expect(out).toContain("تصویر کاور برند");
    expect(out).toContain("متن بیش از حد مجاز است.");
    expect(out).toContain('accept="image/png,image/webp"');
  });
  it("فرم با تصویر فعلی و انتخاب‌شده", () => {
    const out = form({
      logo: slot({ currentUrl: "https://cdn.test/l.png" }),
      cover: slot({
        pending: { name: "c.webp", previewUrl: "blob:x" },
        problem: "نوع فایل مجاز نیست.",
      }),
    });
    expect(out).toContain('src="https://cdn.test/l.png"');
    expect(out).toContain('src="blob:x"');
    expect(out).toContain("c.webp");
    expect(out).toContain("نوع فایل مجاز نیست.");
  });
});
