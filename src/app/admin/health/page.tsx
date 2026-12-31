import { HealthContent } from "@/features/admin/health/components/health-content";

/** پنل پشت ورود ادمین است و داده‌اش در کلاینت گرفته می‌شود؛ اعتبارسنجی «ناوبری فوری» برایش بی‌معنی است. */
export const instant = false;

export default function AdminHealthPage() {
  return <HealthContent />;
}
