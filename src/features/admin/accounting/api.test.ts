import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { ApiRequestError } from "@/lib/api/errors";
import {
  createAgent,
  enqueuePing,
  enqueueReferenceData,
  fetchAudit,
  fetchJobs,
  fetchStatus,
  fetchSyncDetail,
  fetchSyncs,
  requestSync,
  resolveJob,
  retryJob,
  revokeAgent,
} from "./api";
import { accountingError } from "./errors";

vi.mock("@/lib/api", () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const ok = (data: unknown) => ({ message: "", code: "", timestamp: "", path: "", data });
beforeEach(() => Object.values(api).forEach((fn) => vi.mocked(fn).mockReset()));

describe("accounting api", () => {
  it("خواندنی‌ها با مسیر و query درست", async () => {
    vi.mocked(api.get).mockResolvedValue(ok({}) as never);
    await fetchStatus();
    await fetchSyncs({ page: 2, pageSize: 20 });
    await fetchSyncDetail("a/b", { page: 1, kind: "updated" });
    await fetchAudit({ level: "warn", event: "provider.down" });
    await fetchJobs({ status: "needs_attention", orderId: "o1" });
    const calls = vi.mocked(api.get).mock.calls;
    expect(calls[0][0]).toBe("/admin/accounting/status");
    expect(calls[1]).toEqual([
      "/admin/accounting/syncs",
      { query: { page: 2, pageSize: 20 }, signal: undefined },
    ]);
    expect(calls[2][0]).toBe("/admin/accounting/syncs/a%2Fb");
    expect(calls[2][1]).toMatchObject({ query: { page: 1, kind: "updated" } });
    expect(calls[3][1]).toMatchObject({ query: { level: "warn", event: "provider.down" } });
    expect(calls[4][1]).toMatchObject({ query: { status: "needs_attention", orderId: "o1" } });
  });

  it("نوشتنی‌ها با CSRF و بدنه‌ی درست", async () => {
    vi.mocked(api.post).mockResolvedValue(ok({ agents: 2 }) as never);
    expect(await requestSync()).toEqual({ agents: 2 });
    await createAgent({ name: "ک", provider: "dasht" });
    await revokeAgent("x y");
    await enqueuePing();
    await enqueueReferenceData();
    await retryJob("j1");
    await resolveJob("j1", "دستی شد");
    const calls = vi.mocked(api.post).mock.calls;
    expect(calls.map((c) => c[0])).toEqual([
      "/admin/accounting/sync-request",
      "/admin/accounting/agents",
      "/admin/accounting/agents/x%20y/revoke",
      "/admin/accounting/jobs/ping",
      "/admin/accounting/jobs/reference-data",
      "/admin/accounting/jobs/j1/retry",
      "/admin/accounting/jobs/j1/resolve",
    ]);
    expect(calls[1][1]).toEqual({ csrf: true, body: { name: "ک", provider: "dasht" } });
    expect(calls[6][1]).toEqual({ csrf: true, body: { note: "دستی شد" } });
    expect(calls.every((c) => (c[1] as { csrf?: boolean }).csrf === true)).toBe(true);
  });
});

describe("accountingError", () => {
  const err = (code: string, message = "سرور") =>
    new ApiRequestError({ status: 409, code, message });
  it("کد شناخته‌شده پیام فارسی ثابت می‌گیرد", () => {
    expect(accountingError(err("ACCOUNTING_NO_ACTIVE_AGENT"), "x")).toContain("عامل فعالی");
    expect(accountingError(err("ACCOUNTING_JOB_NOT_RETRYABLE"), "x")).toContain("قابل تلاش");
  });
  it("کد ناشناخته پیام سرور و غیر API متن پیش‌فرض", () => {
    expect(accountingError(err("OTHER", "پیام سرور"), "x")).toBe("پیام سرور");
    expect(accountingError(new Error("boom"), "پیش‌فرض")).toBe("پیش‌فرض");
  });
});
