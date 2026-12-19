import { describe, expect, it } from "vitest";
import { resolveApiBaseUrl } from "./base-url";

const site = "https://shop.example.ir";

describe("resolveApiBaseUrl", () => {
  it("در مرورگر همان آدرس عمومی را می‌دهد (می‌تواند خالی باشد)", () => {
    expect(resolveApiBaseUrl({ isServer: false, publicApiUrl: "", siteUrl: site })).toBe("");
  });

  it("روی سرور اول INTERNAL_API_URL را برمی‌دارد", () => {
    expect(
      resolveApiBaseUrl({
        isServer: true,
        publicApiUrl: "",
        internalApiUrl: "http://backend:3000",
        siteUrl: site,
      }),
    ).toBe("http://backend:3000");
  });

  it("روی سرور آدرس عمومی مطلق را قبول می‌کند", () => {
    expect(
      resolveApiBaseUrl({ isServer: true, publicApiUrl: "http://localhost:3000", siteUrl: site }),
    ).toBe("http://localhost:3000");
  });

  it("روی سرور اگر هیچ‌کدام مطلق نبود به آدرس سایت می‌رود", () => {
    expect(resolveApiBaseUrl({ isServer: true, publicApiUrl: "", siteUrl: site })).toBe(site);
  });

  it("INTERNAL_API_URL خالی یا فاصله نادیده گرفته می‌شود", () => {
    expect(
      resolveApiBaseUrl({ isServer: true, publicApiUrl: "", internalApiUrl: "  ", siteUrl: site }),
    ).toBe(site);
  });
});
