import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { fetchHealth } from "./api";

vi.mock("@/lib/api", () => ({ api: { get: vi.fn() } }));

const report = {
  status: "ok",
  checkedAt: "x",
  summary: { up: 8, degraded: 0, down: 0, skipped: 0 },
  checks: [],
};

beforeEach(() => vi.mocked(api.get).mockReset());

describe("fetchHealth", () => {
  it("حالت عادی refresh نمی‌فرستد", async () => {
    vi.mocked(api.get).mockResolvedValue({ code: "HEALTH_OK", data: report } as never);
    expect(await fetchHealth(false)).toEqual(report);
    const [path, opts] = vi.mocked(api.get).mock.calls[0] as [string, { query: unknown }];
    expect(path).toBe("/admin/health");
    expect(opts.query).toEqual({ refresh: undefined });
  });
  it("بررسی دوباره refresh=true می‌فرستد", async () => {
    vi.mocked(api.get).mockResolvedValue({ code: "HEALTH_OK", data: report } as never);
    await fetchHealth(true);
    const [, opts] = vi.mocked(api.get).mock.calls[0] as [string, { query: unknown }];
    expect(opts.query).toEqual({ refresh: "true" });
  });
});
