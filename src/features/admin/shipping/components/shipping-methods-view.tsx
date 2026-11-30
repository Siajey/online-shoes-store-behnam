import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StateMessage } from "@/components/ui/state-message";
import { formatPrice } from "@/lib/format";
import { shippingAdminCopy as t } from "../copy";
import type { AdminShippingMethod, MethodForm } from "../types";
import { CARRIERS, type FormErrors } from "../validation";

const CARRIER_OPTIONS = CARRIERS.map((c) => ({ value: c, label: t.carriers[c] ?? c }));
const carrierLabel = (c: string) => t.carriers[c] ?? c;
const money = (n: number | null) => (n === null ? t.meta.none : formatPrice(n));

export type MethodListProps = {
  methods: readonly AdminShippingMethod[];
  busyId: string | null;
  confirmingId: string | null;
  actionError?: string;
  onEdit: (m: AdminShippingMethod) => void;
  onToggle: (m: AdminShippingMethod) => void;
  onAskDelete: (id: string) => void;
  onConfirmDelete: (id: string) => void;
  onCancelDelete: () => void;
};

export function MethodList(p: MethodListProps) {
  if (p.methods.length === 0) return <StateMessage>{t.empty}</StateMessage>;
  return (
    <div className="flex flex-col gap-3">
      {p.actionError && <StateMessage tone="error">{p.actionError}</StateMessage>}
      <ul className="flex flex-col gap-3">
        {p.methods.map((m) => {
          const busy = p.busyId === m.id;
          return (
            <li key={m.id} className="rounded-card bg-surface flex flex-col gap-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{m.name}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs ${
                        m.isActive ? "bg-surface-2 text-ok" : "bg-surface-2 text-fg-muted"
                      }`}
                    >
                      {m.isActive ? t.active : t.inactive}
                    </span>
                  </div>
                  <div dir="ltr" className="text-fg-muted mt-1 text-start text-xs">
                    {m.code}
                  </div>
                  {m.description && (
                    <p className="text-fg-secondary mt-1 text-sm">{m.description}</p>
                  )}
                </div>
                {p.confirmingId === m.id ? (
                  <div
                    className="flex flex-wrap items-center gap-2"
                    role="group"
                    aria-label={t.deleteConfirm}
                  >
                    <span className="text-danger text-sm">{t.deleteConfirm}</span>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busy}
                      onClick={() => p.onConfirmDelete(m.id)}
                    >
                      {t.confirmDelete}
                    </Button>
                    <Button size="sm" variant="ghost" disabled={busy} onClick={p.onCancelDelete}>
                      {t.cancel}
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => p.onToggle(m)}
                    >
                      {m.isActive ? t.deactivate : t.activate}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() => p.onEdit(m)}
                    >
                      {t.edit}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => p.onAskDelete(m.id)}
                    >
                      {t.delete}
                    </Button>
                  </div>
                )}
              </div>
              <dl className="text-fg-secondary grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3 lg:grid-cols-5">
                <Meta label={t.meta.carrier} value={carrierLabel(m.carrier)} />
                <Meta label={t.meta.service} value={m.service} ltr />
                <Meta label={t.meta.fallback} value={money(m.fallbackFee)} />
                <Meta label={t.meta.free} value={money(m.freeThreshold)} />
                <Meta
                  label={t.meta.handling}
                  value={m.handlingFee > 0 ? formatPrice(m.handlingFee) : t.meta.none}
                />
              </dl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const Meta = ({ label, value, ltr }: { label: string; value: string; ltr?: boolean }) => (
  <div>
    <dt className="text-fg-muted text-xs">{label}</dt>
    <dd dir={ltr ? "ltr" : undefined} className={ltr ? "text-start" : undefined}>
      {value}
    </dd>
  </div>
);

export type MethodFormViewProps = {
  editing: boolean;
  values: MethodForm;
  errors: FormErrors;
  formError?: string;
  pending: boolean;
  onChange: (values: MethodForm) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

export function MethodFormView(p: MethodFormViewProps) {
  const f = t.fields;
  const err = (k: keyof MethodForm) => (p.errors[k] ? t.errors[p.errors[k]!] : undefined);
  const set = <K extends keyof MethodForm>(k: K, v: MethodForm[K]) =>
    p.onChange({ ...p.values, [k]: v });
  return (
    <form
      noValidate
      className="rounded-card bg-surface flex max-w-2xl flex-col gap-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        p.onSubmit();
      }}
    >
      <h3 className="text-lg font-medium">{p.editing ? t.editTitle : t.addTitle}</h3>
      <Input
        label={f.code}
        hint={f.codeHint}
        ltr
        value={p.values.code}
        disabled={p.editing}
        error={err("code")}
        onChange={(e) => set("code", e.target.value)}
      />
      <Input
        label={f.name}
        value={p.values.name}
        error={err("name")}
        onChange={(e) => set("name", e.target.value)}
      />
      <Input
        label={f.description}
        value={p.values.description}
        error={err("description")}
        onChange={(e) => set("description", e.target.value)}
      />
      <Select
        label={f.carrier}
        options={CARRIER_OPTIONS}
        value={p.values.carrier}
        onChange={(e) => set("carrier", e.target.value)}
      />
      <Input
        label={f.service}
        hint={f.serviceHint}
        ltr
        value={p.values.service}
        error={err("service")}
        onChange={(e) => set("service", e.target.value)}
      />
      <Input
        label={f.fallbackFee}
        hint={f.fallbackHint}
        ltr
        inputMode="numeric"
        value={p.values.fallbackFee}
        error={err("fallbackFee")}
        onChange={(e) => set("fallbackFee", e.target.value)}
      />
      <Input
        label={f.freeThreshold}
        hint={f.freeHint}
        ltr
        inputMode="numeric"
        value={p.values.freeThreshold}
        error={err("freeThreshold")}
        onChange={(e) => set("freeThreshold", e.target.value)}
      />
      <Input
        label={f.handlingFee}
        ltr
        inputMode="numeric"
        value={p.values.handlingFee}
        error={err("handlingFee")}
        onChange={(e) => set("handlingFee", e.target.value)}
      />
      <Input
        label={f.position}
        hint={f.positionHint}
        ltr
        inputMode="numeric"
        value={p.values.position}
        error={err("position")}
        onChange={(e) => set("position", e.target.value)}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={p.values.isActive}
          onChange={(e) => set("isActive", e.target.checked)}
        />
        {f.isActive}
      </label>
      {p.formError && <StateMessage tone="error">{p.formError}</StateMessage>}
      <div className="flex gap-3">
        <Button type="submit" disabled={p.pending}>
          {p.pending ? t.saving : t.save}
        </Button>
        <Button type="button" variant="ghost" disabled={p.pending} onClick={p.onCancel}>
          {t.cancel}
        </Button>
      </div>
    </form>
  );
}
