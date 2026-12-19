import { cn } from "@/lib/cn";

/**
 * جای‌نگهدار تصویر: زمینه‌ی ملایم با آیکن عکس. باید داخل عنصر `relative` قرار بگیرد
 * و کل آن را می‌پوشاند. `loading` یعنی تصویر هنوز در راه است (چشمک ملایم).
 */
export function ImagePlaceholder({
  loading = false,
  className,
}: {
  loading?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-image-placeholder={loading ? "loading" : "empty"}
      className={cn(
        "bg-surface-2 text-fg-muted/50 absolute inset-0 flex items-center justify-center",
        loading && "motion-safe:animate-pulse",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-1/3 max-h-16 max-w-16 min-w-5">
        <path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 2v9.2l3.6-3.6a1 1 0 0 1 1.4 0l3.5 3.5 2.1-2.1a1 1 0 0 1 1.4 0L19 14.2V5H5Zm0 14h14v-2.6l-2.8-2.8-2.1 2.1a1 1 0 0 1-1.4 0L9.3 12.2 5 16.5V19Zm10-11.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z" />
      </svg>
    </span>
  );
}
