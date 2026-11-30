"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import {
  createShippingMethod,
  deleteShippingMethod,
  fetchShippingMethods,
  updateShippingMethod,
} from "../api";
import { shippingAdminCopy as t } from "../copy";
import { shippingAdminError } from "../errors";
import { EMPTY_FORM, toForm } from "../mappers";
import type { AdminShippingMethod, MethodForm } from "../types";
import { validateMethod, type FormErrors } from "../validation";
import { MethodFormView, MethodList } from "./shipping-methods-view";

type List =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminShippingMethod[] };
type Mode = { kind: "list" } | { kind: "add" } | { kind: "edit"; id: string };

/** فهرست و مدیریت روش‌های ارسال: ساخت، ویرایش، فعال/غیرفعال‌سازی و حذف. */
export function ShippingMethodsContent() {
  const [list, setList] = useState<List>({ status: "loading" });
  const [mode, setMode] = useState<Mode>({ kind: "list" });
  const [values, setValues] = useState<MethodForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string>();
  const [pending, setPending] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string>();
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    fetchShippingMethods()
      .then((items) => {
        if (!cancelled) setList({ status: "ready", items });
      })
      .catch((e: unknown) => {
        if (!cancelled) setList({ status: "error", message: shippingAdminError(e, t.loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function openForm(next: Mode, initial: MethodForm) {
    setMode(next);
    setValues(initial);
    setErrors({});
    setFormError(undefined);
    setActionError(undefined);
    setConfirmingId(null);
  }

  async function submit() {
    const editing = mode.kind === "edit";
    const result = validateMethod(values, editing ? "edit" : "create");
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setFormError(undefined);
    setPending(true);
    try {
      if (mode.kind === "edit") await updateShippingMethod(mode.id, result.value);
      else await createShippingMethod(result.value);
      setMode({ kind: "list" });
      reload();
    } catch (e) {
      setFormError(shippingAdminError(e, t.saveError));
    } finally {
      setPending(false);
    }
  }

  async function toggle(m: AdminShippingMethod) {
    setBusyId(m.id);
    setActionError(undefined);
    try {
      const next = await updateShippingMethod(m.id, { isActive: !m.isActive });
      setList((l) =>
        l.status === "ready"
          ? { status: "ready", items: l.items.map((i) => (i.id === m.id ? next : i)) }
          : l,
      );
    } catch (e) {
      setActionError(shippingAdminError(e, t.actionError));
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    setActionError(undefined);
    try {
      await deleteShippingMethod(id);
      setConfirmingId(null);
      setList((l) =>
        l.status === "ready" ? { status: "ready", items: l.items.filter((i) => i.id !== id) } : l,
      );
    } catch (e) {
      setActionError(shippingAdminError(e, t.deleteError));
      setConfirmingId(null);
    } finally {
      setBusyId(null);
    }
  }

  if (list.status === "loading") return <StateMessage>{t.loading}</StateMessage>;
  if (list.status === "error") {
    return (
      <div className="flex flex-col items-center gap-4">
        <StateMessage tone="error" className="w-full">
          {list.message}
        </StateMessage>
        <Button
          variant="secondary"
          onClick={() => {
            setList({ status: "loading" });
            reload();
          }}
        >
          {t.retry}
        </Button>
      </div>
    );
  }

  return (
    <section aria-labelledby="admin-shipping-title" className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="admin-shipping-title" className="text-xl font-medium">
          {t.title}
        </h2>
        {mode.kind === "list" && (
          <Button onClick={() => openForm({ kind: "add" }, EMPTY_FORM)}>{t.add}</Button>
        )}
      </div>
      {mode.kind !== "list" ? (
        <MethodFormView
          editing={mode.kind === "edit"}
          values={values}
          errors={errors}
          formError={formError}
          pending={pending}
          onChange={setValues}
          onSubmit={() => void submit()}
          onCancel={() => setMode({ kind: "list" })}
        />
      ) : (
        <MethodList
          methods={list.items}
          busyId={busyId}
          confirmingId={confirmingId}
          actionError={actionError}
          onEdit={(m) => openForm({ kind: "edit", id: m.id }, toForm(m))}
          onToggle={(m) => void toggle(m)}
          onAskDelete={(id) => {
            setActionError(undefined);
            setConfirmingId(id);
          }}
          onConfirmDelete={(id) => void remove(id)}
          onCancelDelete={() => setConfirmingId(null)}
        />
      )}
    </section>
  );
}
