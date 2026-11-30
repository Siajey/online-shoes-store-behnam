import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api/errors";
import {
  MissingUploadFieldsError,
  StorageUploadError,
} from "@/features/admin/products/gallery/gallery-api";
import { adminSettingsCopy as t } from "./copy";
import { heroErrorMessage, parseSettingInvalid } from "./errors";

const err = (code: string, message: string) => new ApiRequestError({ status: 400, code, message });

describe("parseSettingInvalid", () => {
  it("دلیل و اندیس اسلاید", () => {
    expect(parseSettingInvalid("Invalid setting: title (slide index: 1).")).toEqual({
      reason: "title",
      slideIndex: 1,
    });
    expect(parseSettingInvalid("Invalid setting: slides.")).toEqual({
      reason: "slides",
      slideIndex: undefined,
    });
    expect(parseSettingInvalid("something else")).toBeNull();
  });
});

describe("heroErrorMessage", () => {
  it("SETTING_INVALID با شماره‌ی اسلاید (از ۱ نمایش می‌دهد)", () => {
    expect(
      heroErrorMessage(err("SETTING_INVALID", "Invalid setting: title (slide index: 1).")),
    ).toBe(`${t.slideLabel(2)}: ${t.serverReasons.title}`);
  });
  it("SETTING_INVALID برای تعداد", () => {
    expect(heroErrorMessage(err("SETTING_INVALID", "Invalid setting: slides."))).toBe(
      t.serverReasons.slides,
    );
  });
  it("SETTING_INVALID ناشناخته به پیش‌فرض می‌افتد", () => {
    expect(heroErrorMessage(err("SETTING_INVALID", "???"))).toBe(t.errors.saveFailed);
  });
  it("آپلود و کدهای فایل", () => {
    expect(heroErrorMessage(new StorageUploadError(0))).toBe(t.errors.uploadFailed);
    expect(heroErrorMessage(new MissingUploadFieldsError())).toBe(t.errors.badTarget);
    expect(heroErrorMessage(err("FILE_TOO_LARGE", "x"))).toBe(t.errors.fileTooLarge);
    expect(heroErrorMessage(err("OTHER", "پیام سرور"))).toBe("پیام سرور");
    expect(heroErrorMessage(new Error("x"), "پیش‌فرض")).toBe("پیش‌فرض");
  });
});
