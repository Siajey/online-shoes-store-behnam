import { Button } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/format";
import { accountingCopy as t } from "../copy";
import { pageCount } from "../labels";

type PagerProps = {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
};

/** صفحه‌بندی ساده با شماره‌ی صفحه (API حسابداری cursor ندارد). */
export function Pager({ page, pageSize, total, onPage }: PagerProps) {
  const pages = pageCount(total, pageSize);
  if (pages <= 1) {
    return <p className="text-fg-muted text-sm">{t.total(toPersianDigits(total))}</p>;
  }
  return (
    <nav className="flex flex-wrap items-center justify-between gap-3" aria-label={t.tabsLabel}>
      <span className="text-fg-muted text-sm">
        {t.pageOf(toPersianDigits(page), toPersianDigits(pages))} ·{" "}
        {t.total(toPersianDigits(total))}
      </span>
      <span className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          {t.prev}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          {t.next}
        </Button>
      </span>
    </nav>
  );
}

/** حالت‌های مشترک بارگذاری، خطا و خالی. */
export function LoadStatus({
  state,
  onRetry,
}: {
  state: { status: "loading" } | { status: "error"; message: string };
  onRetry: () => void;
}) {
  if (state.status === "loading") {
    return (
      <p role="status" className="text-fg-muted py-10 text-center text-sm">
        {t.loading}
      </p>
    );
  }
  return (
    <div
      role="alert"
      className="rounded-card bg-surface flex flex-col items-center gap-4 px-6 py-10 text-center"
    >
      <p className="text-danger text-sm leading-8">{state.message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        {t.retry}
      </Button>
    </div>
  );
}
