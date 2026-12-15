"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { fetchAdminProducts } from "@/features/admin/products/api";
import { toPersianDigits } from "@/lib/format";
import {
  createVariant,
  deleteVariant,
  editVariant,
  fetchAdminVariants,
  releaseOverride,
} from "../api";
import { variantsCopy as t } from "../copy";
import { isSkuTaken, variantMessage } from "../errors";
import {
  EMPTY_FILTERS,
  EMPTY_INPUT,
  type AdminVariant,
  type VariantFilters,
  type VariantInput,
} from "../types";
import { changedFields, validateVariant, type VariantErrors } from "../validation";
import {
  FilterBar,
  VariantForm,
  VariantList,
  type PendingAction,
  type ProductOption,
} from "./variants-view";

const PAGE_SIZE = 30;
const PRODUCT_LIMIT = 30;
/** مکث بعد از آخرین حرف تایپ‌شده، تا برای هر کلید درخواست نرود. */
const SEARCH_DELAY_MS = 350;

type List =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminVariant[]; nextCursor: string | null };
type Mode = { kind: "list" } | { kind: "add" } | { kind: "edit"; variant: AdminVariant };

const toInput = (v: AdminVariant): VariantInput => ({
  sku: v.sku,
  title: v.title,
  price: String(v.price),
  stock: String(v.stock),
  isActive: v.isActive,
  productId: v.productId ?? "",
  attributes: v.attributes.map((a) => ({ ...a })),
});

export function VariantsContent() {
  const [filters, setFilters] = useState<VariantFilters>(EMPTY_FILTERS);
  const [draftQuery, setDraftQuery] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [list, setList] = useState<List>({ status: "loading" });
  const [mode, setMode] = useState<Mode>({ kind: "list" });
  const [values, setValues] = useState<VariantInput>(EMPTY_INPUT);
  const [errors, setErrors] = useState<VariantErrors>({});
  const [formError, setFormError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState<PendingAction>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [loadingMore, setLoadingMore] = useState(false);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [productQuery, setProductQuery] = useState("");
  const [chosen, setChosen] = useState<ProductOption | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAdminVariants({ ...filters, pageSize: PAGE_SIZE })
      .then((page) => {
        if (!cancelled) setList({ status: "ready", ...page });
      })
      .catch((e: unknown) => {
        if (!cancelled) setList({ status: "error", message: variantMessage(e, t.loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [filters, reloadKey]);

  // فهرست محصولات برای اتصال؛ فقط وقتی فرم «جدید» یا ویرایشِ تنوعِ بدون محصول باز است.
  const needsProducts =
    mode.kind === "add" || (mode.kind === "edit" && mode.variant.productId === null);
  useEffect(() => {
    if (!needsProducts) return;
    let cancelled = false;
    // بدون عبارت: ۳۰ محصول اول؛ با عبارت: جست‌وجوی سمت سرور (نام یا slug، همه‌ی وضعیت‌ها).
    const timer = setTimeout(
      () => {
        fetchAdminProducts({ q: productQuery, limit: PRODUCT_LIMIT })
          .then((page) => {
            if (!cancelled) setProducts(page.items.map((p) => ({ value: p.id, label: p.name })));
          })
          .catch(() => {
            // اتصال به محصول اختیاری است؛ بدون فهرست هم می‌شود تنوع ساخت.
          });
      },
      productQuery.trim() ? SEARCH_DELAY_MS : 0,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [needsProducts, productQuery]);

  // محصولِ انتخاب‌شده با تغییر جست‌وجو از گزینه‌ها نمی‌افتد.
  const productOptions = useMemo(
    () =>
      chosen && !products.some((p) => p.value === chosen.value) ? [chosen, ...products] : products,
    [products, chosen],
  );

  function changeValues(next: VariantInput) {
    if (next.productId !== values.productId) {
      setChosen(productOptions.find((p) => p.value === next.productId) ?? null);
    }
    setValues(next);
  }

  function restart() {
    setList({ status: "loading" });
    setReloadKey((k) => k + 1);
  }

  function applyFilters(next: VariantFilters) {
    setFilters(next);
    setNotice(undefined);
    setActionError(undefined);
    setPending(null);
    setList({ status: "loading" });
  }

  function openForm(next: Mode) {
    setMode(next);
    setProductQuery("");
    setChosen(null);
    setValues(next.kind === "edit" ? toInput(next.variant) : EMPTY_INPUT);
    setErrors({});
    setFormError(undefined);
    setNotice(undefined);
    setActionError(undefined);
    setPending(null);
  }

  function announceUnpublished(ids: string[]) {
    if (ids.length > 0) setNotice(t.unpublished(toPersianDigits(ids.length)));
  }

  function replace(updated: AdminVariant) {
    setList((l) =>
      l.status === "ready"
        ? { ...l, items: l.items.map((i) => (i.id === updated.id ? updated : i)) }
        : l,
    );
  }

  async function submit() {
    const result = validateVariant(values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setFormError(undefined);
    setSaving(true);
    try {
      if (mode.kind === "edit") {
        const attachTo = mode.variant.productId === null ? values.productId : "";
        // فقط تغییرها فرستاده می‌شود تا اتصال به‌تنهایی override دستی نسازد.
        const patch = {
          ...changedFields(mode.variant, result.value),
          ...(attachTo ? { productId: attachTo } : {}),
        };
        if (Object.keys(patch).length === 0) {
          setMode({ kind: "list" });
          return;
        }
        const res = await editVariant(mode.variant.id, patch);
        replace(res.variant);
        announceUnpublished(res.unpublishedProductIds);
        setMode({ kind: "list" });
        if (attachTo) {
          setNotice(t.attached);
          restart();
        }
      } else {
        await createVariant({
          ...result.value,
          ...(values.productId ? { productId: values.productId } : {}),
        });
        setMode({ kind: "list" });
        restart();
      }
    } catch (e) {
      if (isSkuTaken(e)) setErrors({ sku: "exists" });
      else setFormError(variantMessage(e, t.saveError));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(v: AdminVariant) {
    setBusyId(v.id);
    setActionError(undefined);
    setNotice(undefined);
    try {
      const res = await editVariant(v.id, { isActive: !v.isActive });
      replace(res.variant);
      announceUnpublished(res.unpublishedProductIds);
    } catch (e) {
      setActionError(variantMessage(e, t.actionError));
    } finally {
      setBusyId(null);
    }
  }

  async function confirm(action: NonNullable<PendingAction>) {
    setBusyId(action.id);
    setActionError(undefined);
    setNotice(undefined);
    try {
      if (action.kind === "delete") {
        await deleteVariant(action.id);
        setList((l) =>
          l.status === "ready" ? { ...l, items: l.items.filter((i) => i.id !== action.id) } : l,
        );
        setNotice(t.deleted);
      } else {
        await releaseOverride(action.id);
        setNotice(t.released);
        restart();
      }
    } catch (e) {
      setActionError(variantMessage(e, t.actionError));
    } finally {
      setPending(null);
      setBusyId(null);
    }
  }

  async function loadMore() {
    if (list.status !== "ready" || !list.nextCursor) return;
    setLoadingMore(true);
    try {
      const page = await fetchAdminVariants({
        ...filters,
        cursor: list.nextCursor,
        pageSize: PAGE_SIZE,
      });
      setList({
        status: "ready",
        items: [...list.items, ...page.items],
        nextCursor: page.nextCursor,
      });
    } catch (e) {
      setActionError(variantMessage(e, t.loadError));
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section aria-labelledby="admin-variants-title" className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="admin-variants-title" className="text-xl font-medium">
          {t.title}
        </h2>
        {mode.kind === "list" && <Button onClick={() => openForm({ kind: "add" })}>{t.add}</Button>}
      </div>

      {mode.kind !== "list" ? (
        <VariantForm
          editing={mode.kind === "edit" ? mode.variant : null}
          values={values}
          errors={errors}
          formError={formError}
          pending={saving}
          products={productOptions}
          productQuery={productQuery}
          onProductSearch={setProductQuery}
          onChange={changeValues}
          onSubmit={() => void submit()}
          onCancel={() => setMode({ kind: "list" })}
        />
      ) : (
        <>
          <FilterBar
            query={draftQuery}
            filters={filters}
            onQuery={setDraftQuery}
            onSearch={() => applyFilters({ ...filters, q: draftQuery.trim() })}
            onFilters={(next) => applyFilters({ ...next, q: filters.q })}
          />
          {notice && <StateMessage>{notice}</StateMessage>}
          {actionError && <StateMessage tone="error">{actionError}</StateMessage>}
          {list.status === "loading" && <StateMessage>{t.loading}</StateMessage>}
          {list.status === "error" && (
            <div className="flex flex-col items-center gap-4">
              <StateMessage tone="error" className="w-full">
                {list.message}
              </StateMessage>
              <Button variant="secondary" onClick={restart}>
                {t.retry}
              </Button>
            </div>
          )}
          {list.status === "ready" && (
            <>
              <VariantList
                items={list.items}
                pending={pending}
                busyId={busyId}
                onEdit={(v) => openForm({ kind: "edit", variant: v })}
                onToggleActive={(v) => void toggleActive(v)}
                onAsk={setPending}
                onConfirm={(a) => void confirm(a)}
              />
              {list.nextCursor && (
                <div className="flex justify-center">
                  <Button variant="secondary" loading={loadingMore} onClick={() => void loadMore()}>
                    {t.loadMore}
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
