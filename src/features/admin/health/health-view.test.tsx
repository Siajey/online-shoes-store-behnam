import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdminNavView } from "../components/admin-nav";
import { adminTitle } from "../titles";
import { HealthView } from "./components/health-view";
import { durationText, latencyText, probeLabel } from "./labels";
import type { HealthCheck, HealthReport } from "./types";

const base = {
  statusSince: "2026-12-30T10:00:00.000Z",
  latencyMs: 12,
  message: null,
  details: null,
  checkedAt: "2026-12-31T10:00:00.000Z",
};

const checks: HealthCheck[] = [
  { ...base, name: "database", group: "infrastructure", critical: true, status: "up" },
  {
    ...base,
    name: "redis",
    group: "infrastructure",
    critical: false,
    status: "down",
    message: "connection refused",
  },
  {
    ...base,
    name: "process",
    group: "application",
    critical: false,
    status: "up",
    details: {
      eventLoopP99Ms: 8,
      heapUsedMb: 120,
      heapLimitMb: 2048,
      rssMb: 200,
      uptimeSeconds: 7500,
    },
  },
  {
    ...base,
    name: "zibal",
    group: "external",
    critical: false,
    status: "skipped",
    latencyMs: null,
    details: { httpStatus: 200 },
  },
  {
    ...base,
    name: "circuit-breakers",
    group: "application",
    critical: false,
    status: "degraded",
    details: { breakers: [{ name: "tipax", state: "open" }] },
  },
  {
    ...base,
    name: "future-probe",
    group: "application",
    critical: false,
    status: "up",
    details: { x: 1 },
  },
];

const report = (status: HealthReport["status"]): HealthReport => ({
  status,
  checkedAt: "2026-12-31T10:00:00.000Z",
  summary: { up: 3, degraded: 1, down: 1, skipped: 1 },
  checks,
});

const render = (r: HealthReport, extra: { busy?: boolean; failed?: boolean } = {}) =>
  renderToStaticMarkup(
    <HealthView report={r} busy={!!extra.busy} failed={!!extra.failed} onRecheck={() => {}} />,
  );

describe("HealthView", () => {
  it("وضعیت کلی و خلاصه را نشان می‌دهد", () => {
    const out = render(report("degraded"));
    expect(out).toContain("عملکرد ناقص");
    expect(out).toContain("بررسی دوباره");
    expect(out).toContain("غیرفعال");
  });
  it("قطع‌بودن Redis صفحه‌ی خرابی کامل نمی‌سازد؛ فقط همان کارت قطع است", () => {
    const out = render(report("degraded"));
    expect(out).not.toContain("از دسترس خارج");
    expect(out).toContain("کش (Redis)");
    expect(out).toContain("connection refused");
  });
  it("وضعیت down کلی فقط وقتی نمایش داده می‌شود که سرور بگوید", () => {
    expect(render(report("down"))).toContain("از دسترس خارج");
    expect(render(report("ok"))).toContain("سالم");
  });
  it("جزئیات پروب‌ها بر اساس نام رندر می‌شود", () => {
    const out = render(report("ok"));
    expect(out).toContain("۲ ساعت و ۵ دقیقه");
    expect(out).toContain("کد پاسخ HTTP");
    expect(out).toContain("باز (قطع)");
  });
  it("پروب ناشناخته با نام انگلیسی و بدون جزئیات نمایش داده می‌شود", () => {
    const out = render(report("ok"));
    expect(out).toContain("future-probe");
  });
  it("حالت بررسی و خطای دریافت خودکار", () => {
    expect(render(report("ok"), { busy: true })).toContain("در حال بررسی…");
    expect(render(report("ok"), { failed: true })).toContain('role="alert"');
  });
});

describe("برچسب‌ها", () => {
  it("تبدیل‌ها", () => {
    expect(probeLabel("database")).toBe("پایگاه‌داده");
    expect(probeLabel("zzz")).toBe("zzz");
    expect(latencyText(null)).toBe("—");
    expect(latencyText(12.4)).toBe("۱۲ میلی‌ثانیه");
    expect(durationText(90061)).toBe("۱ روز و ۱ ساعت و ۱ دقیقه");
  });
});

describe("منوی سلامت سیستم", () => {
  it("لینک در منو هست و فعال می‌شود", () => {
    const out = renderToStaticMarkup(<AdminNavView pathname="/admin/health" />);
    expect(out).toContain('href="/admin/health"');
    expect(out).toContain("سلامت سیستم");
    expect(out).toContain('aria-current="page"');
    expect(adminTitle("/admin/health")).toBe("سلامت سیستم");
  });
});
