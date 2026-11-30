import { api } from "@/lib/api";
import type { AdminShippingMethodDto } from "./dto";
import { toAdminMethod } from "./mappers";
import type { AdminShippingMethod } from "./types";
import type { MethodPayload } from "./validation";

const withCsrf = { csrf: true } as const;
const base = "/admin/shipping-methods";

export async function fetchShippingMethods(signal?: AbortSignal): Promise<AdminShippingMethod[]> {
  const { data } = await api.get<AdminShippingMethodDto[]>(base, { signal });
  return data.map(toAdminMethod).sort((a, b) => a.position - b.position);
}

export async function createShippingMethod(body: MethodPayload): Promise<AdminShippingMethod> {
  const { data } = await api.post<AdminShippingMethodDto>(base, { ...withCsrf, body });
  return toAdminMethod(data);
}

/** کد روش قابل تغییر نیست؛ بدنه نباید code داشته باشد. */
export async function updateShippingMethod(
  id: string,
  body: Partial<Omit<MethodPayload, "code">>,
): Promise<AdminShippingMethod> {
  const { data } = await api.patch<AdminShippingMethodDto>(`${base}/${encodeURIComponent(id)}`, {
    ...withCsrf,
    body,
  });
  return toAdminMethod(data);
}

export async function deleteShippingMethod(id: string): Promise<void> {
  await api.delete(`${base}/${encodeURIComponent(id)}`, withCsrf);
}
