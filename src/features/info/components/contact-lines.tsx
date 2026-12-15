import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { toPersianDigits } from "@/lib/format";
import { infoCopy } from "../copy";
import { InstagramIcon, PhoneIcon, TelegramIcon } from "./contact-icons";

type Contact = { phone: string; telegram: string; instagram: string };
type Line = { key: string; icon: ReactNode; label: string; text?: string; href: string };

/** فقط مواردی که در config/site.ts پر شده‌اند ساخته می‌شوند. */
function contactLines(contact: Contact): Line[] {
  const c = infoCopy.contact;
  const { phone, telegram, instagram } = contact;
  const lines: Line[] = [];
  if (phone) {
    lines.push({
      key: "phone",
      icon: <PhoneIcon />,
      label: c.phoneLabel,
      text: toPersianDigits(phone),
      href: `tel:${phone}`,
    });
  }
  if (telegram) {
    lines.push({ key: "telegram", icon: <TelegramIcon />, label: c.telegramLabel, href: telegram });
  }
  if (instagram) {
    lines.push({
      key: "instagram",
      icon: <InstagramIcon />,
      label: c.instagramLabel,
      href: instagram,
    });
  }
  return lines;
}

/** راه‌های ارتباطی با آیکون؛ اگر هیچ‌کدام پر نباشد پیام جایگزین نشان داده می‌شود. */
export function ContactLines({
  empty,
  contact = siteConfig.contact,
}: {
  empty: string;
  contact?: Contact;
}) {
  const lines = contactLines(contact);
  if (lines.length === 0) return <p className="text-fg-muted">{empty}</p>;
  return (
    <ul className="flex flex-col gap-3">
      {lines.map((line) => {
        const external = line.href.startsWith("http");
        return (
          <li key={line.key}>
            <a
              href={line.href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="bg-surface hover:bg-surface-2 focus-visible:outline-brand rounded-card flex items-center gap-3 px-4 py-3 transition-colors focus-visible:outline-2 motion-reduce:transition-none"
            >
              <span className="bg-surface-2 text-brand flex size-10 shrink-0 items-center justify-center rounded-full">
                {line.icon}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className={line.text ? "text-fg-muted text-sm" : "text-fg font-medium"}>
                  {line.label}
                </span>
                {line.text && (
                  <span dir="ltr" className="text-fg text-start font-medium">
                    {line.text}
                  </span>
                )}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
