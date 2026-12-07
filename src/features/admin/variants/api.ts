import { api, type Page } from "@/lib/api";
import type { AdminVariantDto, AdminVariantsPageDto, EditVariantResultDto } from "./dto";
import { toAdminVariant } from "./mappers";
import type { AdminVariant, VariantFilters } from "./types";
import type { VariantPayload } from "./validation";

export type VariantListParams = Partial<VariantFilters> & { cursor?: string; pageSize?: number };

export async function fetchAdminVariants(
  params: VariantListParams = {},
  signal?: AbortSignal,
): Promise<Page<AdminVariant>> {
  const res = await api.get<AdminVariantsPageDto>("/admin/variants", {
    query: {
      q: params.q?.trim() || undefined,
      source: params.source || undefined,
      isActive: params.isActive || undefined,
      assigned: params.assigned || undefined,
      overridden: params.overridden || undefined,
      nextCursor: params.cursor,
      pageSize: params.pageSize,
    },
    signal,
  });
  return { items: res.data.items.map(toAdminVariant), nextCursor: res.data.nextCursor ?? null };
}

export async function createVariant(
  input: VariantPayload & { productId?: string },
): Promise<AdminVariant> {
  const res = await api.post<AdminVariantDto>("/admin/variants", { body: input });
  return toAdminVariant(res.data);
}

export type EditResult = { variant: AdminVariant; unpublishedProductIds: string[] };

/**
 * ویرایش (حداقل یک فیلد). تنوع Dasht با ویرایش داده «override دستی» می‌گیرد.
 * productId فقط برای تنوعِ بدون محصول است؛ اتصال به‌تنهایی override نمی‌سازد.
 */
export async function editVariant(
  id: string,
  patch: Partial<VariantPayload> & { productId?: string },
): Promise<EditResult> {
  const res = await api.patch<EditVariantResultDto>(`/admin/variants/${encodeURIComponent(id)}`, {
    body: patch,
  });
  return {
    variant: toAdminVariant(res.data.variant),
    unpublishedProductIds: res.data.unpublishedProductIds ?? [],
  };
}

export async function releaseOverride(id: string): Promise<void> {
  await api.post(`/admin/variants/${encodeURIComponent(id)}/release-override`);
}

export async function deleteVariant(id: string): Promise<void> {
  await api.delete(`/admin/variants/${encodeURIComponent(id)}`);
}
