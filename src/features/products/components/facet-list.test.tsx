import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FacetList, type FacetItem } from "./facet-list";

const make = (n: number, pinnedIndex = -1): FacetItem[] =>
  Array.from({ length: n }, (_, i) => ({
    key: `k${i}`,
    text: `برند ${i}`,
    pinned: i === pinnedIndex,
    node: <span>{`گزینه ${i}`}</span>,
  }));

const hiddenCount = (html: string) => (html.match(/hidden=""/g) ?? []).length;

describe("FacetList", () => {
  it("بیشتر از سقف پنهان می‌شود و دکمه‌ی نمایش بیشتر دارد", () => {
    const out = renderToStaticMarkup(<FacetList items={make(10)} limit={6} />);
    expect(hiddenCount(out)).toBe(4);
    expect(out).toContain("نمایش بیشتر (۴)");
  });

  it("همه‌ی گزینه‌ها در صفحه می‌مانند تا فرم کامل ارسال شود", () => {
    const out = renderToStaticMarkup(<FacetList items={make(10)} limit={6} />);
    expect(out).toContain("گزینه 9");
  });

  it("گزینه‌ی انتخاب‌شده حتی بعد از سقف دیده می‌شود", () => {
    const out = renderToStaticMarkup(<FacetList items={make(10, 8)} limit={6} />);
    expect(hiddenCount(out)).toBe(3);
  });

  it("تا سقف دکمه ندارد", () => {
    const out = renderToStaticMarkup(<FacetList items={make(5)} limit={6} />);
    expect(hiddenCount(out)).toBe(0);
    expect(out).not.toContain("نمایش بیشتر");
  });

  it("کادر جستجو فقط وقتی خواسته شود", () => {
    expect(renderToStaticMarkup(<FacetList items={make(12)} searchable />)).toContain(
      'type="search"',
    );
    expect(renderToStaticMarkup(<FacetList items={make(12)} />)).not.toContain('type="search"');
  });
});
