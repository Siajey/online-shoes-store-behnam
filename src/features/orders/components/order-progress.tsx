import { cn } from "@/lib/cn";
import { ordersCopy as t } from "../copy";
import { formatOrderDate } from "../format";
import { progressSteps } from "../progress";
import type { OrderDetail } from "../types";

/** نوار پیشرفت سفارش: عمودی در موبایل و افقی از sm به بالا. برای سفارش لغو یا منقضی چیزی نشان نمی‌دهد. */
export function OrderProgress({ order }: { order: OrderDetail }) {
  const steps = progressSteps(order);
  if (!steps) return null;
  const finished = order.status === "delivered";
  return (
    <section className="rounded-card bg-surface flex flex-col gap-4 p-5">
      <h2 className="text-base font-medium">{t.progress.title}</h2>
      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-4 sm:gap-2">
        {steps.map((s) => (
          <li
            key={s.key}
            aria-current={s.current && !finished ? "step" : undefined}
            className="flex gap-3 sm:flex-col sm:gap-2.5"
          >
            <span
              aria-hidden
              className={cn(
                "w-1.5 flex-none self-stretch rounded-full sm:h-1.5 sm:w-full sm:self-auto",
                s.reached ? (finished ? "bg-ok" : "bg-brand") : "bg-line",
                s.current && !finished && "motion-safe:animate-pulse",
              )}
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className={cn("text-sm", s.reached ? "text-fg font-medium" : "text-fg-muted")}>
                {s.label}
                {s.reached && !s.current && <span className="sr-only"> ({t.progress.done})</span>}
                {s.current && !finished && <span className="sr-only"> ({t.progress.current})</span>}
              </span>
              {s.date && <span className="text-fg-muted text-xs">{formatOrderDate(s.date)}</span>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
