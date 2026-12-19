import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { glass } from "@/lib/glass";
import { aboutCopy, type AboutPhoto, type AboutSection } from "../copy";

const GRID: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
};

/** عکس‌ها فقط وقتی نزدیک دیده‌شدن هستند بارگذاری می‌شوند (lazy پیش‌فرض next/image). */
function Photo({
  photo,
  sizes,
  priority = false,
  className,
}: {
  photo: AboutPhoto;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("bg-surface-2 relative aspect-3/4 overflow-hidden rounded-2xl", className)}>
      <SmartImage
        src={photo.src}
        alt={photo.alt}
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}

function Section({ section }: { section: AboutSection }) {
  const count = section.photos.length;
  return (
    <section aria-labelledby={`about-${section.id}`} className="mt-12 lg:mt-20">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-14">
        <div className="lg:sticky lg:top-8">
          <h2 id={`about-${section.id}`} className="text-xl font-semibold lg:text-2xl">
            {section.title}
          </h2>
          <div className="text-fg-secondary mt-4 flex flex-col gap-4 leading-8 lg:text-[17px] lg:leading-9">
            {section.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </div>
        <div className={cn("grid gap-3 lg:gap-4", GRID[count] ?? "grid-cols-2")}>
          {section.photos.map((p) => (
            <Photo
              key={p.src}
              photo={p}
              sizes={
                count === 3 ? "(min-width: 1024px) 20vw, 33vw" : "(min-width: 1024px) 24vw, 50vw"
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutView() {
  const c = aboutCopy;
  return (
    <main className="mx-auto w-full max-w-300 px-4 py-8 lg:px-8 lg:py-14">
      <header className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
        <div>
          <p className="text-brand text-sm font-medium">{c.eyebrow}</p>
          <h1 className="mt-2 text-3xl leading-[1.5] font-semibold lg:text-5xl">{c.title}</h1>
          <p className="text-fg-secondary mt-4 text-base leading-8 lg:text-lg lg:leading-9">
            {c.lead}
          </p>
        </div>
        <Photo
          photo={c.hero}
          priority
          sizes="(min-width: 1024px) 480px, 100vw"
          className="aspect-4/5 w-full max-w-md justify-self-center lg:max-w-none"
        />
      </header>

      {c.sections.map((s) => (
        <Section key={s.id} section={s} />
      ))}

      <section className={cn("rounded-card mt-14 p-6 lg:mt-24 lg:p-12", glass)}>
        <p className="text-fg-secondary leading-8 lg:text-lg lg:leading-9">{c.closing}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-brand text-2xl font-semibold">{c.signature}</p>
          <Link href="/products" className={buttonVariants({ size: "lg" })}>
            {c.shopCta}
          </Link>
        </div>
      </section>
    </main>
  );
}
