import type { AdminShippingMethodDto } from "./dto";
import type { AdminShippingMethod, MethodForm } from "./types";

export const toAdminMethod = (d: AdminShippingMethodDto): AdminShippingMethod => ({
  id: d.id,
  code: d.code,
  name: d.name,
  description: d.description ?? null,
  carrier: d.carrier,
  service: d.service,
  isActive: d.isActive !== false,
  position: d.position ?? 0,
  fallbackFee: d.fallbackFee ?? null,
  freeThreshold: d.freeThreshold ?? null,
  handlingFee: d.handlingFee ?? 0,
});

export const EMPTY_FORM: MethodForm = {
  code: "",
  name: "",
  description: "",
  carrier: "rate_table",
  service: "",
  position: "0",
  fallbackFee: "",
  freeThreshold: "",
  handlingFee: "0",
  isActive: true,
};

export const toForm = (m: AdminShippingMethod): MethodForm => ({
  code: m.code,
  name: m.name,
  description: m.description ?? "",
  carrier: m.carrier,
  service: m.service,
  position: String(m.position),
  fallbackFee: m.fallbackFee === null ? "" : String(m.fallbackFee),
  freeThreshold: m.freeThreshold === null ? "" : String(m.freeThreshold),
  handlingFee: String(m.handlingFee),
  isActive: m.isActive,
});
