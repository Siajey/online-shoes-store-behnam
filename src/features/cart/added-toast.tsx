"use client";

import Link from "next/link";
import { useEffect } from "react";
import { cartCopy } from "./copy";
import { TOAST_MS, dismissAdded, useAddedState } from "./feedback";

/** پیام کوتاه «به سبد اضافه شد» بالای منوی پایین (موبایل) یا گوشه‌ی صفحه (دسکتاپ). */
export function AddedToast() {
  const { id, text } = useAddedState();

  useEffect(() => {
    if (!text) return;
    const timer = setTimeout(dismissAdded, TOAST_MS);
    return () => clearTimeout(timer);
  }, [id, text]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-32 z-50 flex justify-center px-4 lg:bottom-8 lg:justify-start lg:px-8"
    >
      {text && (
        <div
          key={id}
          className="bg-surface-2 text-fg border-line pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg backdrop-blur-md"
        >
          <span className="bg-ok text-on-brand flex size-6 flex-none items-center justify-center rounded-full">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12l4 4 10-10" />
            </svg>
          </span>
          <span className="min-w-0 truncate">{text}</span>
          <Link
            href="/cart"
            onClick={dismissAdded}
            className="text-brand flex-none font-medium underline underline-offset-4"
          >
            {cartCopy.viewCart}
          </Link>
        </div>
      )}
    </div>
  );
}
