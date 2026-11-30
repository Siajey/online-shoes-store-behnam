import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { shippingAdminCopy as t } from "../copy";
import { EMPTY_FORM } from "../mappers";
import type { AdminShippingMethod } from "../types";
import {
  MethodFormView,
  MethodList,
  type MethodFormViewProps,
  type MethodListProps,
} from "./shipping-methods-view";

const noop = () => {};
const method = (over: Partial<AdminShippingMethod> = {}): AdminShippingMethod => ({
  id: "1",
  code: "post",
  name: "پست پیشتاز",
  description: "ارسال با پست",
  carrier: "iran_post",
  service: "post_pishtaz",
  isActive: true,
  position: 0,
  fallbackFee: 115000,
  freeThreshold: 3000000,
  handlingFee: 0,
  ...over,
});
const list = (over: Partial<MethodListProps> = {}) =>
  renderToStaticMarkup(
    <MethodList
      methods={[method()]}
      busyId={null}
      confirmingId={null}
      onEdit={noop}
      onToggle={noop}
      onAskDelete={noop}
      onConfirmDelete={noop}
      onCancelDelete={noop}
      {...over}
    />,
  );
const form = (over: Partial<MethodFormViewProps> = {}) =>
  renderToStaticMarkup(
    <MethodFormView
      editing={false}
      values={EMPTY_FORM}
      errors={{}}
      pending={false}
      onChange={noop}
      onSubmit={noop}
      onCancel={noop}
      {...over}
    />,
  );

describe("MethodList", () => {
  it("نام، کد، حامل فارسی و وضعیت", () => {
    const out = list();
    expect(out).toContain("پست پیشتاز");
    expect(out).toContain("post_pishtaz");
    expect(out).toContain(t.carriers.iran_post);
    expect(out).toContain(t.active);
    expect(out).toContain(t.deactivate);
  });
  it("روش غیرفعال دکمه‌ی فعال‌سازی دارد", () => {
    const out = list({ methods: [method({ isActive: false })] });
    expect(out).toContain(t.inactive);
    expect(out).toContain(t.activate);
  });
  it("لیست خالی و تأیید حذف و خطا", () => {
    expect(list({ methods: [] })).toContain(t.empty);
    const out = list({ confirmingId: "1", actionError: "ناموفق" });
    expect(out).toContain(t.deleteConfirm);
    expect(out).toContain("ناموفق");
  });
});

describe("MethodFormView", () => {
  it("ساخت: فیلد کد فعال است و حامل‌ها هست", () => {
    const out = form();
    expect(out).toContain(t.addTitle);
    expect(out).not.toContain('disabled=""');
    for (const c of Object.values(t.carriers)) expect(out).toContain(c);
  });
  it("ویرایش: کد قفل است و خطا نمایش داده می‌شود", () => {
    const out = form({
      editing: true,
      values: { ...EMPTY_FORM, code: "post" },
      errors: { name: "required" },
    });
    expect(out).toContain(t.editTitle);
    expect(out).toMatch(/disabled/);
    expect(out).toContain(t.errors.required);
  });
});
