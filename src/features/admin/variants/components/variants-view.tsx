import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StateMessage } from "@/components/ui/state-message";
import { siteConfig } from "@/config/site";
import { formatPrice, toPersianDigits } from "@/lib/format";
import { variantsCopy as t } from "../copy";
import { canDelete, type AdminVariant, type VariantFilters, type VariantInput } from "../types";
import { MAX_ATTRIBUTES, type VariantErrors } from "../validation";

const f = t.filters;

export type ProductOption = { value: string; label: string };
export type PendingAction = { id: string; kind: "delete" | "release" } | null;

export function FilterBar({
  query,
  filters,
  onQuery,
  onSearch,
  onFilters,
}: {
  query: string;
  filters: VariantFilters;
  onQuery: (q: string) => void;
  onSearch: () => void;
  onFilters: (next: VariantFilters) => void;
}) {
  return (
    <form
      role="search"
      className="rounded-card bg-surface grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
    >
      <div className="sm:col-span-2 lg:col-span-4">
        <Input
          label={f.search}
          type="search"
          ltr
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </div>
      <Select
        label={f.source}
        value={filters.source}
        onChange={(e) =>
          onFilters({ ...filters, source: e.target.value as VariantFilters["source"] })
        }
        options={[
          { value: "", label: f.all },
          { value: "manual", label: f.manual },
          { value: "dasht", label: f.dasht },
        ]}
      />
      <Select
        label={f.active}
        value={filters.isActive}
        onChange={(e) =>
          onFilters({ ...filters, isActive: e.target.value as VariantFilters["isActive"] })
        }
        options={[
          { value: "", label: f.all },
          { value: "true", label: f.activeOnly },
          { value: "false", label: f.inactiveOnly },
        ]}
      />
      <Select
        label={f.assigned}
        value={filters.assigned}
        onChange={(e) =>
          onFilters({ ...filters, assigned: e.target.value as VariantFilters["assigned"] })
        }
        options={[
          { value: "", label: f.all },
          { value: "true", label: f.assignedOnly },
          { value: "false", label: f.unassignedOnly },
        ]}
      />
      <Select
        label={f.overridden}
        value={filters.overridden}
        onChange={(e) =>
          onFilters({ ...filters, overridden: e.target.value as VariantFilters["overridden"] })
        }
        options={[
          { value: "", label: f.all },
          { value: "true", label: f.overriddenOnly },
          { value: "false", label: f.notOverridden },
        ]}
      />
      <div className="sm:col-span-2 lg:col-span-4">
        <Button type="submit" variant="secondary">
          {f.searchButton}
        </Button>
      </div>
    </form>
  );
}

export type VariantListProps = {
  items: readonly AdminVariant[];
  pending: PendingAction;
  busyId: string | null;
  onEdit: (v: AdminVariant) => void;
  onToggleActive: (v: AdminVariant) => void;
  onAsk: (action: PendingAction) => void;
  onConfirm: (action: NonNullable<PendingAction>) => void;
};

export function VariantList({
  items,
  pending,
  busyId,
  onEdit,
  onToggleActive,
  onAsk,
  onConfirm,
}: VariantListProps) {
  if (items.length === 0) return <StateMessage>{t.empty}</StateMessage>;
  return (
    <ul className="flex flex-col gap-3">
      {items.map((v) => {
        const busy = busyId === v.id;
        const asking = pending?.id === v.id ? pending : null;
        return (
          <li key={v.id} className="rounded-card bg-surface flex flex-col gap-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium">{v.title}</div>
                <div dir="ltr" className="text-fg-muted mt-1 text-start text-xs">
                  {v.sku}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge size="sm" variant={v.isManual ? "brand" : "neutral"}>
                  {v.isManual ? t.badges.manual : t.badges.dasht}
                </Badge>
                {!v.isActive && (
                  <Badge size="sm" variant="danger">
                    {t.badges.inactive}
                  </Badge>
                )}
                {v.override && (
                  <Badge size="sm" variant="warning">
                    {t.badges.override}
                  </Badge>
                )}
                <Badge size="sm" variant="neutral">
                  {v.productId ? t.badges.assigned : t.badges.unassigned}
                </Badge>
              </div>
            </div>
            <div className="text-fg-secondary flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <span>
                {formatPrice(v.price, { unit: false })} {siteConfig.currency.unit}
              </span>
              <span>
                {t.row.stock}: {toPersianDigits(v.stock)}
              </span>
              {v.attributes.length > 0 && (
                <span>{v.attributes.map((a) => `${a.name}: ${a.value}`).join("، ")}</span>
              )}
            </div>
            {asking ? (
              <div role="group" className="flex flex-col gap-3">
                <p className="text-danger text-sm leading-7">
                  {asking.kind === "delete" ? t.confirm.delete : t.confirm.release}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busy}
                    onClick={() => onConfirm(asking)}
                  >
                    {asking.kind === "delete" ? t.confirm.deleteYes : t.confirm.releaseYes}
                  </Button>
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => onAsk(null)}>
                    {t.confirm.cancel}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => onEdit(v)}>
                  {t.row.edit}
                </Button>
                {canDelete(v) ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => onAsk({ id: v.id, kind: "delete" })}
                  >
                    {t.row.delete}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => onToggleActive(v)}
                  >
                    {v.isActive ? t.row.deactivate : t.row.activate}
                  </Button>
                )}
                {v.override && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => onAsk({ id: v.id, kind: "release" })}
                  >
                    {t.row.release}
                  </Button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export type VariantFormProps = {
  editing: AdminVariant | null;
  values: VariantInput;
  errors: VariantErrors;
  formError?: string;
  pending: boolean;
  products: readonly ProductOption[];
  /** عبارت جست‌وجوی محصول؛ اگر onProductSearch داده نشود، کادر جست‌وجو نمایش داده نمی‌شود. */
  productQuery?: string;
  onProductSearch?: (query: string) => void;
  onChange: (values: VariantInput) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

export function VariantForm({
  editing,
  values,
  errors,
  formError,
  pending,
  products,
  productQuery = "",
  onProductSearch,
  onChange,
  onSubmit,
  onCancel,
}: VariantFormProps) {
  const message = (key: keyof VariantErrors) => (errors[key] ? t.errors[errors[key]!] : undefined);
  const setAttr = (i: number, patch: Partial<{ name: string; value: string }>) =>
    onChange({
      ...values,
      attributes: values.attributes.map((a, idx) => (idx === i ? { ...a, ...patch } : a)),
    });
  return (
    <form
      noValidate
      className="rounded-card bg-surface flex flex-col gap-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h3 className="text-lg font-medium">{editing ? t.editTitle : t.addTitle}</h3>
      {editing && !editing.isManual && (
        <p className="bg-warn/15 text-warn rounded-2xl p-4 text-sm leading-7">{t.dashtNote}</p>
      )}
      {editing?.override && (
        <p className="text-fg-muted text-sm">
          {t.row.overrideBy}: <span dir="ltr">{editing.override.by}</span>
        </p>
      )}
      <Input
        label={t.fields.sku}
        ltr
        value={values.sku}
        error={message("sku")}
        onChange={(e) => onChange({ ...values, sku: e.target.value })}
      />
      <Input
        label={t.fields.title}
        value={values.title}
        error={message("title")}
        onChange={(e) => onChange({ ...values, title: e.target.value })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t.fields.price}
          ltr
          inputMode="numeric"
          value={values.price}
          error={message("price")}
          onChange={(e) => onChange({ ...values, price: e.target.value })}
        />
        <Input
          label={t.fields.stock}
          ltr
          inputMode="numeric"
          value={values.stock}
          error={message("stock")}
          onChange={(e) => onChange({ ...values, stock: e.target.value })}
        />
      </div>
      {(!editing || editing.productId === null) && onProductSearch && (
        <Input
          label={t.fields.productSearch}
          type="search"
          value={productQuery}
          hint={t.fields.productHint}
          onChange={(e) => onProductSearch(e.target.value)}
        />
      )}
      {(!editing || editing.productId === null) && (
        <Select
          label={t.fields.product}
          hint={editing ? t.fields.attachHint : onProductSearch ? undefined : t.fields.productHint}
          placeholder={t.fields.noProduct}
          value={values.productId}
          options={products}
          onChange={(e) => onChange({ ...values, productId: e.target.value })}
        />
      )}
      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="accent-brand size-5"
          checked={values.isActive}
          onChange={(e) => onChange({ ...values, isActive: e.target.checked })}
        />
        {t.fields.isActive}
      </label>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-fg-secondary mb-1 text-sm">{t.fields.attributes}</legend>
        {values.attributes.map((a, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
            <Input
              label={t.fields.attrName}
              ltr
              value={a.name}
              onChange={(e) => setAttr(i, { name: e.target.value })}
            />
            <Input
              label={t.fields.attrValue}
              value={a.value}
              onChange={(e) => setAttr(i, { value: e.target.value })}
            />
            <Button
              variant="ghost"
              size="sm"
              aria-label={t.fields.removeAttribute}
              onClick={() =>
                onChange({ ...values, attributes: values.attributes.filter((_, idx) => idx !== i) })
              }
            >
              ✕
            </Button>
          </div>
        ))}
        {errors.attributes && (
          <p role="alert" className="text-danger px-2 text-sm">
            {message("attributes")}
          </p>
        )}
        <div>
          <Button
            variant="outline"
            size="sm"
            disabled={values.attributes.length >= MAX_ATTRIBUTES}
            onClick={() =>
              onChange({ ...values, attributes: [...values.attributes, { name: "", value: "" }] })
            }
          >
            {t.fields.addAttribute}
          </Button>
        </div>
      </fieldset>

      {formError && <StateMessage tone="error">{formError}</StateMessage>}
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? t.saving : t.save}
        </Button>
        <Button variant="ghost" disabled={pending} onClick={onCancel}>
          {t.cancel}
        </Button>
      </div>
    </form>
  );
}
