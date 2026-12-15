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

export const env = schema.parse(process.env);
