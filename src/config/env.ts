import { z } from "zod";

const commonSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

const productionSchema = commonSchema.extend({
  NEXT_PUBLIC_API_URL: z.string().default(""),
});

const developmentSchema = commonSchema.extend({
  NEXT_PUBLIC_API_URL: z.string().url("NEXT_PUBLIC_API_URL must be a valid URL"),
});

const schema = process.env.NODE_ENV === "production" ? productionSchema : developmentSchema;

/**
 * مقدارها باید یکی‌یکی و با نام کامل (process.env.NAME) خوانده شوند.
 * Next فقط همین شکل را هنگام ساخت داخل کد مرورگر قرار می‌دهد؛ دادن خودِ process.env
 * به schema در مرورگر یک شیء خالی است و NEXT_PUBLIC_API_URL را undefined می‌کند.
 */
export const env = schema.parse({
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});
