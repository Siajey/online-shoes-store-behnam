import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

/** size="lg": لوگوی بزرگ‌تر برای فوتر؛ در دسکتاپ بزرگ‌تر هم می‌شود. */
export function BrandLogo({
  href = "/",
  className,
  size = "md",
}: {
  href?: string;
  className?: string;
  size?: "md" | "lg";
}) {
  const large = size === "lg";
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center font-semibold",
        large ? "gap-3 text-2xl lg:gap-4 lg:text-3xl" : "gap-2.5 text-xl",
        className,
      )}
    >
      {/* alt خالی: نام برند همین‌جا به‌صورت متن نوشته شده است */}
      <Image
        src="/brand/logo.jpg"
        alt=""
        width={160}
        height={160}
        className={cn("rounded-xl", large ? "size-14 lg:size-20 lg:rounded-2xl" : "size-10")}
      />
      {siteConfig.name}
    </Link>
  );
}
