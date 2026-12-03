import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api/errors";
import { STOCK_MESSAGE, classifyPlaceOrderError } from "./errors";

describe("classifyPlaceOrderError", () => {
  it("کمبود موجودی را به‌عنوان تعارض قابل‌جبران سبد می‌شناسد", () => {
    const e = new ApiRequestError({
      status: 409,
      code: "VARIANT_INSUFFICIENT_STOCK",
      message: "x",
    });
    expect(classifyPlaceOrderError(e)).toEqual({ kind: "stock", message: STOCK_MESSAGE });
  });
});
