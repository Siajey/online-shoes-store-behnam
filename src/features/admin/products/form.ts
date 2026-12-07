import { toEnglishDigits } from "@/lib/format";

export const GENDERS = ["men", "women", "unisex", "kids"] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_LABEL: Record<Gender, string> = {
  men: "مردانه",
  women: "زنانه",
  unisex: "یونیسکس",
  kids: "بچگانه",
};

export const MAX_NAME = 200;
export const MAX_SLUG = 220;
export const MAX_DESCRIPTION = 5000;
/** سقف طول مشخصات کفش (مثل بک‌اند). */
export const MAX_DETAIL_LONG = 100;
export const MAX_DETAIL_SHORT = 60;
export const MIN_WEIGHT = 1;
export const MAX_WEIGHT = 10_000;

/** مشخصات متنیِ اختیاری کفش و سقف طولشان. */
export const SHOE_TEXT_FIELDS = {
  upperMaterial: MAX_DETAIL_LONG,
  soleMaterial: MAX_DETAIL_LONG,
  usage: MAX_DETAIL_LONG,
  countryOfOrigin: MAX_DETAIL_SHORT,
  closureType: MAX_DETAIL_SHORT,
} as const;
export type ShoeTextField = keyof typeof SHOE_TEXT_FIELDS;
export const SHOE_TEXT_KEYS = Object.keys(SHOE_TEXT_FIELDS) as ShoeTextField[];

export type ProductFormInput = {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  brandId: string;
  gender: string;
  upperMaterial: string;
  soleMaterial: string;
  usage: string;
  countryOfOrigin: string;
  closureType: string;
  /** وزن یک جفت به گرم (عدد صحیح ۱ تا ۱۰٬۰۰۰) */
  weightGrams: string;
};

export type ProductFormError = "required" | "tooLong" | "slug" | "weight";
export type ProductFormErrors = Partial<Record<keyof ProductFormInput, ProductFormError>>;

/** مثل slugSchema بک‌اند: حرف و عدد، با خط تیره بین بخش‌ها. */
const SLUG_PATTERN = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u;

export type ProductFormValidation =
  { ok: true; value: ProductPayload } | { ok: false; errors: ProductFormErrors };

export type ProductPayload = {
  name: string;
  slug: string;
  description: string;
  categoryId: string | null;
  brandId: string | null;
  gender: Gender;
  upperMaterial: string | null;
  soleMaterial: string | null;
  usage: string | null;
  countryOfOrigin: string | null;
  closureType: string | null;
  weightGrams: number | null;
};

const clean = (s: string) => s.trim().replace(/\s+/g, " ");

/** slugLocked: بعد از اولین انتشار، slug قابل تغییر نیست و بررسی نمی‌شود. */
export function validateProductForm(
  raw: ProductFormInput,
  opts: { slugLocked?: boolean } = {},
): ProductFormValidation {
  const name = clean(raw.name);
  const slug = clean(raw.slug).toLowerCase();
  const description = raw.description.trim();
  const errors: ProductFormErrors = {};

  if (!name) errors.name = "required";
  else if (name.length > MAX_NAME) errors.name = "tooLong";

  if (!opts.slugLocked) {
    if (!slug) errors.slug = "required";
    else if (slug.length > MAX_SLUG) errors.slug = "tooLong";
    else if (!SLUG_PATTERN.test(slug)) errors.slug = "slug";
  }

  if (description.length > MAX_DESCRIPTION) errors.description = "tooLong";
  if (!(GENDERS as readonly string[]).includes(raw.gender)) errors.gender = "required";

  const texts = {} as Record<ShoeTextField, string | null>;
  for (const key of SHOE_TEXT_KEYS) {
    const text = clean(raw[key]);
    if (text.length > SHOE_TEXT_FIELDS[key]) errors[key] = "tooLong";
    texts[key] = text || null;
  }

  let weightGrams: number | null = null;
  const weightText = toEnglishDigits(raw.weightGrams).replace(/[,٬\s]/g, "");
  if (weightText !== "") {
    const n = Number(weightText);
    if (/^\d+$/.test(weightText) && n >= MIN_WEIGHT && n <= MAX_WEIGHT) weightGrams = n;
    else errors.weightGrams = "weight";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: {
      name,
      slug,
      description,
      categoryId: raw.categoryId || null,
      brandId: raw.brandId || null,
      gender: raw.gender as Gender,
      ...texts,
      weightGrams,
    },
  };
}

export const EMPTY_FORM: ProductFormInput = {
  name: "",
  slug: "",
  description: "",
  categoryId: "",
  brandId: "",
  gender: "",
  upperMaterial: "",
  soleMaterial: "",
  usage: "",
  countryOfOrigin: "",
  closureType: "",
  weightGrams: "",
};
