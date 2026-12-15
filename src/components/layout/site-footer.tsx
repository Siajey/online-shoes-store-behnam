import Image from "next/image";
import Link from "next/link";
import { footerGroups } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { InstagramIcon, TelegramIcon } from "@/features/info/components/contact-icons";
import { BrandLogo } from "./brand-logo";
import { layoutCopy } from "./copy";

export function SiteFooter() {
  const { phone, email, address, telegram, instagram } = siteConfig.contact;
  const lines = [phone, email].filter(Boolean);
  const socials = [
    { key: "telegram", href: telegram, label: layoutCopy.telegramLabel, icon: <TelegramIcon /> },
    {
      key: "instagram",
      href: instagram,
      label: layoutCopy.instagramLabel,
      icon: <InstagramIcon />,
    },
  ].filter((item) => item.href);
  const hasContact = lines.length > 0 || Boolean(address) || socials.length > 0;
  const badges = siteConfig.trustBadges.filter((badge) => badge.image);

  return (
    <footer className="bg-deep">
      <div className="mx-auto w-full max-w-300 px-6 pt-10 pb-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] lg:gap-12">
          <div className="col-span-2 lg:col-span-1">
            <BrandLogo size="lg" />
            <p className="text-fg-muted mt-4 text-sm leading-8 font-light">
              {siteConfig.description}
            </p>
          </div>

          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="mb-4 text-base font-medium">{group.title}</h3>
              <ul className="text-fg-muted flex flex-col gap-3 text-sm">
                {group.items.map((item) => (
                  <li key={item.href + item.label}>
                    <Link
                      href={item.href}
                      className="hover:text-fg transition-colors motion-reduce:transition-none"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {hasContact && (
            <div className="col-span-2 lg:col-span-1">
              <h3 className="mb-4 text-base font-medium">{layoutCopy.contactTitle}</h3>
              <ul className="text-fg-muted flex flex-col gap-3 text-sm">
                {lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
                {address && (
                  <li className="flex flex-col gap-1">
                    <span className="text-fg-secondary font-medium">{layoutCopy.addressTitle}</span>
                    <span className="leading-7">{address}</span>
                  </li>
                )}
              </ul>
              {socials.length > 0 && (
                <ul className="mt-4 flex gap-3">
                  {socials.map((item) => (
                    <li key={item.key}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        className="bg-surface text-fg-secondary hover:text-brand focus-visible:outline-brand flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-2 motion-reduce:transition-none"
                      >
                        {item.icon}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {badges.length > 0 && (
          <ul className="mt-8 flex flex-wrap items-center gap-4">
            {badges.map((badge) => {
              const image = (
                <Image
                  src={badge.image}
                  alt={badge.label}
                  width={96}
                  height={96}
                  unoptimized
                  className="bg-surface h-20 w-auto rounded-xl object-contain p-2"
                />
              );
              return (
                <li key={badge.id}>
                  {badge.href ? (
                    <a
                      href={badge.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-visible:outline-brand block rounded-xl focus-visible:outline-2"
                    >
                      {image}
                    </a>
                  ) : (
                    image
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <div className="border-line text-fg-muted mt-10 flex flex-col gap-2 border-t pt-5 text-[13px] lg:flex-row lg:items-center lg:justify-between">
          <span>
            © {siteConfig.copyrightYear} {siteConfig.name}. {layoutCopy.rights}
          </span>
          {siteConfig.contact.telegram && (
            <span>
              {layoutCopy.developerLabel}{" "}
              <a
                href={siteConfig.contact.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand animate-blink font-semibold underline underline-offset-4"
              >
                {layoutCopy.developerLink}
              </a>
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
