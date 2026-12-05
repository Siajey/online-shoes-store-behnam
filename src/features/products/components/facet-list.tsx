"use client";

import { useState, type ReactNode } from "react";
import { toPersianDigits } from "@/lib/format";
import { productCopy as t } from "../copy";

export type FacetItem = {
  key: string;
  /** متن برای جستجو */
  text: string;
  /** انتخاب‌شده؛ همیشه دیده می‌شود. */
  pinned: boolean;
  node: ReactNode;
};

type Props = {
  items: readonly FacetItem[];
  /** چند مورد اول، قبل از «نمایش بیشتر» */
  limit?: number;
  searchable?: boolean;
};

const normalize = (s: string) => s.replace(/[‌\s]+/g, "").toLowerCase();

/**
 * فهرست گزینه‌های فیلتر با «نمایش بیشتر» و جستجوی اختیاری.
 * همه‌ی گزینه‌ها در صفحه می‌مانند و فقط پنهان می‌شوند، تا انتخاب‌شده‌ها هنگام ارسال فرم گم نشوند.
 */
export function FacetList({ items, limit = 6, searchable = false }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const q = normalize(query);
  const searching = q.length > 0;
  const hiddenCount = Math.max(0, items.length - limit);
  const matches = items.map((it) => !searching || normalize(it.text).includes(q));
  const anyMatch = matches.some(Boolean);

  return (
    <div className="flex flex-col gap-3">
      {searchable && (
        <input
          type="search"
          aria-label={t.searchBrands}
          placeholder={t.searchBrands}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
          className="bg-surface-2 text-fg placeholder:text-fg-muted focus-visible:outline-brand h-10 w-full min-w-0 rounded-full border-0 px-4 text-sm focus-visible:outline-2"
        />
      )}
      <div
        className={
          expanded || searching
            ? "flex max-h-64 flex-col gap-3 overflow-y-auto overscroll-contain"
            : "flex flex-col gap-3"
        }
      >
        {items.map((it, i) => {
          const visible = matches[i] && (expanded || searching || i < limit || it.pinned);
          return (
            <div key={it.key} hidden={!visible}>
              {it.node}
            </div>
          );
        })}
      </div>
      {searching && !anyMatch && <p className="text-fg-muted text-sm">{t.noFacetMatch}</p>}
      {hiddenCount > 0 && !searching && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="text-brand focus-visible:outline-brand self-start text-sm hover:underline focus-visible:outline-2"
        >
          {expanded ? t.showLess : t.showMore(toPersianDigits(hiddenCount))}
        </button>
      )}
    </div>
  );
}
