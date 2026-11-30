import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdminNavView } from "../components/admin-nav";
import { adminTitle } from "../titles";

describe("منوی روش‌های ارسال", () => {
  it("لینک در منو هست و مسیرش فعال می‌شود", () => {
    const out = renderToStaticMarkup(<AdminNavView pathname="/admin/shipping" />);
    expect(out).toContain('href="/admin/shipping"');
    expect(out).toContain("روش‌های ارسال");
    expect(out).toContain('aria-current="page"');
  });
  it("عنوان صفحه", () => {
    expect(adminTitle("/admin/shipping")).toBe("روش‌های ارسال");
  });
});
