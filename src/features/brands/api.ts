import { api } from "@/lib/api";
import type { BrandDto } from "./dto";
import { toBrands } from "./mappers";
import type { Brand } from "./types";

/** فهرست عمومی برندها (بدون ورود). */
export async function fetchBrands(signal?: AbortSignal): Promise<Brand[]> {
  const { data } = await api.get<BrandDto[]>("/brands", { signal });
  return toBrands(data);
}
