import { Spinner } from "./spinner";

/** لودینگ وسط صفحه با کفش دونده؛ برای loading.tsx یا بخش‌هایی که داده می‌گیرند. */
export function PageLoader({ label = "در حال بارگذاری" }: { label?: string }) {
  return (
    <div className="text-brand flex min-h-[50dvh] items-center justify-center">
      <Spinner variant="shoe" size="lg" label={label} />
    </div>
  );
}
