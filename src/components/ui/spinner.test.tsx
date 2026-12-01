import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PageLoader } from "./page-loader";
import { Spinner } from "./spinner";

describe("Spinner", () => {
  it("بدون label تزئینی و پنهان است", () => {
    const out = renderToStaticMarkup(<Spinner variant="steps" />);
    expect(out).toContain('aria-hidden="true"');
    expect(out).not.toContain('role="status"');
  });
  it("با label برای صفحه‌خوان اعلام می‌شود", () => {
    const out = renderToStaticMarkup(<Spinner variant="shoe" label="در حال بارگذاری" />);
    expect(out).toContain('role="status"');
    expect(out).toContain("در حال بارگذاری");
  });
  it("هر سه طرح و حرکت کاهش‌یافته", () => {
    const shoe = renderToStaticMarkup(<Spinner variant="shoe" size="lg" />);
    expect(shoe).toContain("animate-shoe-bob");
    expect(shoe).toContain("motion-reduce:animate-none");
    expect(renderToStaticMarkup(<Spinner variant="steps" />)).toContain("animate-step");
    expect(renderToStaticMarkup(<Spinner variant="ring" />)).toContain("animate-spin");
  });
  it("PageLoader اعلام وضعیت دارد", () => {
    expect(renderToStaticMarkup(<PageLoader />)).toContain('role="status"');
  });
});
