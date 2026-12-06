import Image from "next/image";
import Link from "next/link";
import { formatPrice, toPersianDigits } from "@/lib/format";
import { landingCopy } from "../copy";
import { heroCopy as t } from "../hero-copy";
import { isProductTile, type AsideItem, type ProductTile } from "../hero-aside";
import { ASIDE_TILES, type AsideTile, type HeroSlide } from "../hero-slides";
import { HeroShoe } from "./hero-shoe";

const focus = "focus-visible:outline-brand focus-visible:outline-2 focus-visible:outline-offset-2";
const ctaBase =
  "inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full px-7 text-base font-bold";

const ArrowStart = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

const Chevron = ({ dir }: { dir: "next" | "prev" }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={dir === "next" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
  </svg>
);

/** ظاهر شیشه‌ای کارت‌های کنار اسلایدر: نیمه‌شفاف، تاری پشت، لبه‌ی روشن. */
const glassTile = (brand: boolean) =>
  `relative isolate overflow-hidden border border-white/30 backdrop-blur-xl shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_10px_30px_rgb(0_0_0/0.10)] transition-transform motion-safe:hover:-translate-y-0.5 ${
    brand ? "bg-brand/75 text-on-brand" : "bg-surface-2/60 text-fg"
  }`;

/** برق ملایی که هر چند ثانیه روی کارت می‌گذرد؛ با کاهش حرکت نمایش داده نمی‌شود. */
const Sheen = ({ delay = 0 }: { delay?: number }) => (
  <span
    aria-hidden="true"
    className="motion-safe:animate-sheen pointer-events-none absolute inset-y-0 start-0 -z-10 hidden w-1/4 bg-linear-to-r from-transparent via-white/35 to-transparent motion-safe:block"
    style={{ animationDelay: `${delay}s` }}
  />
);

const roundBtn = `bg-surface-2 border-line text-fg flex size-11 items-center justify-center rounded-full border ${focus}`;

export type HeroViewProps = {
  slides: readonly HeroSlide[];
  index: number;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  /** اسلایدها خودکار عوض می‌شوند؛ پس تغییر متن را برای صفحه‌خوان اعلام نکن. */
  autoRotating?: boolean;
  /** دو کارت کنار اسلایدر؛ پیش‌فرض کارت‌های ثابت. */
  aside?: readonly AsideItem[];
};

function ProductAsideTile({ tile, delay }: { tile: ProductTile; delay: number }) {
  const brand = tile.tone === "brand";
  return (
    <Link
      href={tile.href}
      className={`rounded-sheet flex min-w-65 snap-start flex-col gap-4 p-5 lg:min-w-0 lg:flex-1 lg:p-6 ${glassTile(brand)} ${focus}`}
    >
      <Sheen delay={delay} />
      <span className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold ${
            brand ? "bg-white/20" : "bg-brand text-on-brand"
          }`}
        >
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-current motion-safe:animate-pulse"
          />
          {tile.eyebrow}
        </span>
        {tile.discountLabel && (
          <span className="bg-danger rounded-full px-3 py-1 text-[13px] font-extrabold text-white">
            {toPersianDigits(tile.discountLabel)}
          </span>
        )}
      </span>
      <span className="flex items-center gap-4 lg:flex-col lg:items-stretch lg:gap-3">
        <span className="bg-surface relative block size-24 shrink-0 overflow-hidden rounded-2xl lg:aspect-[4/3] lg:size-auto">
          {tile.imageUrl && (
            <Image
              src={tile.imageUrl}
              alt=""
              fill
              unoptimized
              sizes="(min-width: 60rem) 320px, 96px"
              className="object-cover"
            />
          )}
        </span>
        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="line-clamp-2 text-base leading-relaxed font-extrabold lg:text-lg">
            {tile.title}
          </span>
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-base font-extrabold">{formatPrice(tile.price)}</span>
            {tile.originalPrice && (
              <span
                className={`text-sm line-through ${brand ? "opacity-75" : "text-fg-secondary"}`}
              >
                {formatPrice(tile.originalPrice, { unit: false })}
              </span>
            )}
          </span>
        </span>
      </span>
      <span
        className={`mt-auto inline-flex items-center gap-2 text-[15px] font-bold ${brand ? "" : "text-brand"}`}
      >
        {tile.cta}
        <ArrowStart />
      </span>
    </Link>
  );
}

function Tile({ tile, delay }: { tile: AsideTile; delay: number }) {
  const brand = tile.tone === "brand";
  return (
    <Link
      href={tile.href}
      className={`rounded-sheet flex min-w-65 snap-start flex-col justify-between gap-5 p-6 lg:min-w-0 lg:flex-1 lg:p-7 ${glassTile(brand)} ${focus}`}
    >
      <Sheen delay={delay} />
      <span className="flex flex-col gap-2">
        <span className={`text-sm font-bold ${brand ? "" : "text-ok"}`}>{tile.eyebrow}</span>
        <span className="text-lg leading-relaxed font-extrabold lg:text-2xl">{tile.title}</span>
        <span
          className={`hidden text-[15px] leading-8 lg:block ${brand ? "" : "text-fg-secondary"}`}
        >
          {tile.text}
        </span>
      </span>
      <span
        className={`inline-flex items-center gap-2 text-[15px] font-bold ${brand ? "" : "text-brand"}`}
      >
        {tile.cta}
        <ArrowStart />
      </span>
    </Link>
  );
}

export function HeroView({
  slides,
  index,
  onSelect,
  onPrev,
  onNext,
  autoRotating = false,
  aside = ASIDE_TILES,
}: HeroViewProps) {
  const slide = slides[index] ?? slides[0];
  if (!slide) return null;
  const many = slides.length > 1;
  const onImg = Boolean(slide.bg);
  return (
    <div className="mx-auto flex w-full max-w-300 flex-col gap-4 px-4 py-4 lg:flex-row lg:gap-5 lg:px-8 lg:py-8">
      <h1 className="sr-only">{landingCopy.heroTitle}</h1>
      <section
        aria-roledescription="carousel"
        aria-label={t.carouselLabel}
        className="bg-surface rounded-card lg:rounded-sheet relative flex min-w-0 flex-1 flex-col justify-between gap-4 overflow-hidden p-5 lg:min-h-144 lg:gap-6 lg:p-12"
      >
        {slide.bg && (
          <>
            <picture className="relative -mx-5 -mt-5 block aspect-[1600/1160] lg:absolute lg:inset-0 lg:m-0 lg:aspect-auto">
              <source media="(min-width: 60rem)" srcSet={slide.bg.desktop} />
              {}
              <img
                src={slide.bg.mobile}
                alt={slide.bgAlt ?? ""}
                className="absolute inset-0 size-full object-cover"
              />
            </picture>
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden lg:block lg:bg-linear-to-l lg:from-black/80 lg:via-black/50 lg:to-transparent"
            />
          </>
        )}
        <div className="relative flex flex-col gap-4 lg:flex-1 lg:flex-row lg:items-center lg:gap-8">
          <div
            aria-live={autoRotating ? "off" : "polite"}
            className="relative z-10 flex min-w-0 flex-1 flex-col items-start gap-3 lg:gap-5"
          >
            {slide.eyebrow && (
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium lg:px-4 lg:py-2 lg:text-sm ${
                  onImg
                    ? "bg-surface-2 text-fg-secondary lg:bg-black/45 lg:text-white"
                    : "bg-surface-2 text-fg-secondary"
                }`}
              >
                <span
                  className="ring-line size-2 rounded-full ring-1"
                  style={{ background: slide.disc }}
                />
                {slide.eyebrow}
              </span>
            )}
            <h2
              className={`text-[28px] leading-normal font-extrabold lg:text-[46px] lg:leading-[1.45] ${onImg ? "lg:text-white" : ""}`}
            >
              {slide.title}
            </h2>
            {slide.sub && (
              <p
                className={`max-w-110 text-[15px] leading-8 lg:text-[17px] lg:leading-9 ${onImg ? "text-fg-secondary lg:text-white/85" : "text-fg-secondary"}`}
              >
                {slide.sub}
              </p>
            )}
            <div className="mt-1 flex w-full flex-wrap gap-3 lg:mt-2 lg:w-auto">
              {slide.cta && slide.href && (
                <Link
                  href={slide.href}
                  className={`${ctaBase} w-full lg:w-auto ${focus}`}
                  style={{ background: slide.disc, color: slide.ink }}
                >
                  {slide.cta}
                  <ArrowStart />
                </Link>
              )}
              <Link
                href={t.secondaryHref}
                className={`${ctaBase} hidden border font-medium lg:inline-flex ${
                  onImg
                    ? "border-line text-fg lg:border-white/40 lg:text-white"
                    : "border-line text-fg"
                } ${focus}`}
              >
                {t.secondaryCta}
              </Link>
            </div>
          </div>

          {slide.bg ? (
            <div
              aria-hidden="true"
              className="hidden lg:order-none lg:block lg:min-h-85 lg:flex-1"
            />
          ) : (
            <div className="relative order-first flex min-h-57 flex-1 items-center justify-center lg:order-none lg:min-h-85">
              <div
                className="absolute size-52 rounded-full lg:size-90"
                style={{ background: slide.disc }}
              />
              <div className="border-line absolute size-64 rounded-full border-2 border-dashed lg:size-110" />
              <HeroShoe
                kind={slide.shoe}
                upper={slide.upper}
                stripe={slide.stripe}
                className="relative block h-auto w-75 max-w-full -rotate-9 lg:w-117.5"
              />
              <div
                className="absolute end-0 top-0 flex size-21 rotate-8 flex-col items-center justify-center rounded-full text-center lg:end-[4%] lg:top-[6%] lg:size-28"
                style={{
                  background: "#f2b84b",
                  color: "#14202b",
                  boxShadow: "0 0 0 5px var(--bg-surface)",
                }}
              >
                <span className="text-[22px] leading-tight font-extrabold lg:text-3xl">
                  {slide.badge.top}
                </span>
                <span className="text-xs leading-snug font-bold lg:text-sm">
                  {slide.badge.bottom}
                </span>
              </div>
            </div>
          )}
        </div>

        {many && (
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={t.goTo(i + 1)}
                  aria-current={i === index}
                  onClick={() => onSelect(i)}
                  className={`flex h-11 w-11 items-center justify-center ${focus}`}
                >
                  <span
                    className={`ring-line block h-2.5 rounded-full transition-[width] motion-reduce:transition-none ${i === index ? "ring-1" : ""}`}
                    style={{
                      width: i === index ? 32 : 10,
                      background: i === index ? s.disc : "var(--line)",
                    }}
                  />
                </button>
              ))}
            </div>
            <div className="flex gap-2.5">
              <button type="button" aria-label={t.next} onClick={onNext} className={roundBtn}>
                <Chevron dir="next" />
              </button>
              <button type="button" aria-label={t.prev} onClick={onPrev} className={roundBtn}>
                <Chevron dir="prev" />
              </button>
            </div>
          </div>
        )}
      </section>

      <aside
        aria-label={t.asideLabel}
        className="relative isolate -mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:w-80 lg:snap-none lg:flex-col lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        <span
          aria-hidden="true"
          className="bg-brand motion-safe:animate-aurora pointer-events-none absolute start-1/4 -top-6 -z-20 size-40 rounded-full opacity-40 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="bg-danger motion-safe:animate-aurora pointer-events-none absolute end-1/4 -bottom-6 -z-20 size-36 rounded-full opacity-25 blur-3xl [animation-delay:-4s]"
        />
        {aside.map((tile, i) =>
          isProductTile(tile) ? (
            <ProductAsideTile key={tile.id} tile={tile} delay={i * 2.5} />
          ) : (
            <Tile key={tile.id} tile={tile} delay={i * 2.5} />
          ),
        )}
      </aside>
    </div>
  );
}
