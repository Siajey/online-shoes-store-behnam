import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdminNavView } from "../components/admin-nav";
import { adminTitle } from "../titles";

describe("منوی نظرات", () => {
  it("لینک در منو هست و مسیرش فعال می‌شود", () => {
    const out = renderToStaticMarkup(<AdminNavView pathname="/admin/reviews" />);
    expect(out).toContain('href="/admin/reviews"');
    expect(out).toContain('aria-current="page"');
  });
  it("عنوان صفحه", () => {
    expect(adminTitle("/admin/reviews")).toBe("نظرات");
  });
});
