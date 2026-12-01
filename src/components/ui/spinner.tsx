import { cn } from "@/lib/cn";

export type SpinnerVariant = "shoe" | "steps" | "ring";
export type SpinnerSize = "sm" | "md" | "lg";

const SQUARE: Record<SpinnerSize, string> = { sm: "size-5", md: "size-8", lg: "size-14" };
const WIDE: Record<SpinnerSize, string> = { sm: "h-5 w-9", md: "h-8 w-14", lg: "h-14 w-24" };

const still = "motion-reduce:animate-none";

/** کفش کوچکی که روی جا می‌دود (خط‌های سرعت پشتش). برای لودینگ صفحه. */
function Shoe({ className }: { className: string }) {
  return (
    <svg
      viewBox="-10 0 74 42"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <g className="animate-speed-line motion-reduce:animate-none">
        <path d="M-9 17h7" />
      </g>
      <g
        className="animate-speed-line motion-reduce:animate-none"
        style={{ animationDelay: "0.3s" }}
      >
        <path d="M-9 23h9" />
      </g>
      <g
        className="animate-speed-line motion-reduce:animate-none"
        style={{ animationDelay: "0.6s" }}
      >
        <path d="M-9 29h6" />
      </g>
      <ellipse
        cx="32"
        cy="40"
        rx="22"
        ry="1.4"
        fill="currentColor"
        stroke="none"
        className={`animate-shoe-shadow ${still} [transform-origin:center] [transform-box:fill-box]`}
      />
      <g
        className={`animate-shoe-bob ${still} [transform-origin:50%_100%] [transform-box:fill-box]`}
      >
        <path d="M6 30c0-8 4-12 9-13l6-7c2-2.5 5.5-2.5 7.5 0l2 3c4.5 2 9.5 3 15.5 5 8 2.5 12 6.5 12 12" />
        <rect x="4" y="30" width="56" height="6" rx="3" />
        <path d="M24 14l4 4M30 15.5l4 4M36 17l4 4" />
      </g>
    </svg>
  );
}

/** دو جای پا که به‌نوبت روشن می‌شوند. کوچک و مدرن؛ برای دکمه‌ها. */
function Steps({ className }: { className: string }) {
  const print = (cx: number, cy: number, delay: string) => (
    <g fill="currentColor" className={`animate-step ${still}`} style={{ animationDelay: delay }}>
      <ellipse cx={cx} cy={cy} rx="3.3" ry="5.2" />
      <ellipse cx={cx} cy={cy + 8.5} rx="2.4" ry="2.6" />
    </g>
  );
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      {print(10, 7, "0s")}
      {print(22, 13, "0.5s")}
    </svg>
  );
}

/** حلقه‌ی چرخان ساده (جایگزین ایمن). */
function Ring({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("animate-spin motion-reduce:animate-none", className)}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

type SpinnerProps = {
  variant?: SpinnerVariant;
  size?: SpinnerSize;
  /** اگر بدهید، برای صفحه‌خوان «در حال بارگذاری» اعلام می‌شود؛ وگرنه تزئینی و پنهان است. */
  label?: string;
  className?: string;
};

export function Spinner({ variant = "steps", size = "md", label, className }: SpinnerProps) {
  const dims = variant === "shoe" ? WIDE[size] : SQUARE[size];
  const art =
    variant === "shoe" ? (
      <Shoe className={cn(dims, className)} />
    ) : variant === "ring" ? (
      <Ring className={cn(dims, className)} />
    ) : (
      <Steps className={cn(dims, className)} />
    );
  if (!label) return art;
  return (
    <span role="status" className="inline-flex items-center justify-center">
      {art}
      <span className="sr-only">{label}</span>
    </span>
  );
}
