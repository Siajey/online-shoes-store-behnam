import { describe, expect, it } from "vitest";
import { countdownOf } from "./countdown";

const NOW = Date.parse("2026-12-03T10:00:00Z");
const at = (ms: number) => new Date(NOW + ms).toISOString();
const MIN = 60_000;
const HOUR = 60 * MIN;

describe("countdownOf", () => {
  it("ساعت و دقیقه و روز را درست می‌نویسد", () => {
    expect(countdownOf(at(6 * HOUR + 5 * MIN), NOW)).toEqual({
      text: "۶ ساعت مانده",
      urgent: false,
    });
    expect(countdownOf(at(40 * MIN), NOW)).toEqual({ text: "۴۰ دقیقه مانده", urgent: true });
    expect(countdownOf(at(30 * HOUR), NOW)?.text).toBe("۱ روز مانده");
  });
  it("منقضی یا دور را نشان نمی‌دهد", () => {
    expect(countdownOf(at(-MIN), NOW)).toBeNull();
    expect(countdownOf(at(5 * 24 * HOUR), NOW)).toBeNull();
    expect(countdownOf("bad", NOW)).toBeNull();
  });
});
