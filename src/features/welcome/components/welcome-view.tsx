import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { categoryHref } from "@/features/categories/routes";
import { welcomeCopy as t } from "../copy";
import { RotatingWord } from "./rotating-word";
import { TiltStage } from "./tilt-stage";

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });
const rise = "animate-rise motion-reduce:animate-none";

/** جای هر نشان شناور دور کفش؛ موبایل و دسکتاپ جدا. */
const BADGE_POSITIONS = [
  "start-0 top-4 lg:start-2 lg:top-10",
  "end-0 top-28 lg:end-0 lg:top-44",
  "start-6 bottom-6 lg:start-10 lg:bottom-12",
] as const;

/**
 * نمای خالص صفحه‌ی خوش‌آمدگویی: لوگو، کفش شناور با حلقه‌های نبض‌دار و نشان‌های شناور،
 * جمله‌ی زنده با کلمه‌ی چرخان، انتخاب علاقه و دکمه‌ی شروع.
 * موبایل: یک ستون. دسکتاپ (lg): دو ستون؛ متن و دکمه‌ها کنار کفش بزرگ.
 * پس‌زمینه تمام‌عرض صفحه است و فقط محتوا در یک ستون وسط‌چین می‌ماند.
 */
export function WelcomeView({ onStart }: { onStart?: () => void }) {
  return (
    <main className="relative w-full overflow-hidden">
      <div
        aria-hidden="true"
        className="bg-surface animate-drift pointer-events-none absolute -start-24 -top-32 size-80 rounded-full motion-reduce:animate-none lg:-start-40 lg:-top-48 lg:size-[34rem]"
      />
      <div
        aria-hidden="true"
        className="bg-surface-2 animate-drift pointer-events-none absolute -end-16 top-64 size-40 rounded-full motion-reduce:animate-none lg:-end-24 lg:top-80 lg:size-72"
        style={{ animationDelay: "-4s" }}
      />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pt-6 pb-10 lg:max-w-6xl lg:px-12 lg:pt-10 lg:pb-14">
        <div
          aria-hidden="true"
          className="bg-brand/15 pointer-events-none absolute inset-x-0 top-32 mx-auto size-72 rounded-full blur-3xl lg:start-auto lg:end-24 lg:top-40 lg:mx-0 lg:size-[28rem]"
        />

        <div className={`${rise} relative z-10 flex items-center justify-between`}>
          <Image
            src="/brand/logo.jpg"
            alt={siteConfig.name}
            width={76}
            height={76}
            priority
            className="size-11 rounded-xl lg:size-24 lg:rounded-2xl"
          />
          <Link
            href="/"
            onClick={onStart}
            className="text-fg-muted hover:text-fg focus-visible:outline-brand rounded-full px-2 py-1 text-sm focus-visible:outline-2"
          >
            {t.skip}
          </Link>
        </div>

        <div className="relative z-10 flex flex-1 flex-col lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
          <TiltStage className="relative mt-4 h-72 w-full lg:order-2 lg:mt-0 lg:h-136">
            {[0, 1000, 2000].map((ms) => (
              <div
                key={ms}
                aria-hidden="true"
                className="border-brand/40 animate-pulse-ring pointer-events-none absolute size-48 rounded-full border motion-reduce:animate-none lg:size-96"
                style={delay(ms)}
              />
            ))}
            <div
              aria-hidden="true"
              className="bg-fg/10 animate-shoe-shadow pointer-events-none absolute inset-x-0 bottom-5 mx-auto h-4 w-44 rounded-full blur-md motion-reduce:animate-none lg:bottom-14 lg:h-6 lg:w-80"
            />
            <div className="animate-float relative motion-reduce:animate-none">
              <Image
                src={t.shoeImage}
                alt=""
                width={780}
                height={520}
                priority
                sizes="(min-width: 960px) 480px, 288px"
                className="h-auto w-72 -rotate-8 drop-shadow-2xl lg:w-120"
              />
            </div>
            {t.badges.map((label, i) => (
              <span
                key={label}
                aria-hidden="true"
                className={`bg-surface border-line text-fg-secondary animate-float absolute ${BADGE_POSITIONS[i % BADGE_POSITIONS.length]} rounded-full border px-3 py-1.5 text-xs shadow-sm motion-reduce:animate-none lg:px-4 lg:py-2 lg:text-sm`}
                style={delay(i * 900)}
              >
                {label}
              </span>
            ))}
          </TiltStage>

          <div className="mt-4 flex flex-col lg:order-1 lg:mt-0">
            <div className="flex flex-col gap-3 lg:gap-5">
              <h1
                className={`${rise} text-3xl leading-[1.6] font-semibold lg:text-5xl lg:leading-[1.5]`}
                style={delay(150)}
              >
                {t.title}
              </h1>
              <p className={`${rise} text-fg-secondary text-lg lg:text-2xl`} style={delay(300)}>
                {t.lead} <RotatingWord words={t.words} />
              </p>
              <p
                className={`${rise} text-fg-muted text-sm leading-7 font-light lg:text-base lg:leading-8`}
                style={delay(450)}
              >
                {t.text}
              </p>
            </div>

            <section className={`${rise} mt-6 lg:mt-10`} style={delay(600)}>
              <p className="text-fg-muted mb-3 text-sm lg:text-base">{t.interestTitle}</p>
              <ul className="flex flex-wrap gap-2 lg:gap-3">
                {t.interests.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={categoryHref(item.slug)}
                      onClick={onStart}
                      className="bg-surface-2 border-line text-fg hover:border-brand focus-visible:outline-brand inline-flex h-10 items-center rounded-full border px-4 text-sm transition-colors focus-visible:outline-2 motion-reduce:transition-none lg:h-12 lg:px-6 lg:text-base"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <div className={`${rise} mt-8 lg:mt-12`} style={delay(750)}>
              <Link
                href="/"
                onClick={onStart}
                className={buttonVariants({
                  size: "lg",
                  fullWidth: true,
                  className: "lg:w-auto lg:min-w-64",
                })}
              >
                {t.start}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
