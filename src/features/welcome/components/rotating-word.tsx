"use client";

import { useEffect, useState } from "react";
import { nextIndex } from "../interests";

/** کلمه‌ای که هر چند ثانیه با انیمیشن عوض می‌شود. با «کاهش حرکت» ثابت می‌ماند. */
export function RotatingWord({
  words,
  intervalMs = 2400,
}: {
  words: readonly string[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (words.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => nextIndex(i, words.length)), intervalMs);
    return () => clearInterval(id);
  }, [words.length, intervalMs]);
  return (
    <span
      key={index}
      className="text-brand animate-word-in inline-block motion-reduce:animate-none"
    >
      {words[index] ?? ""}
    </span>
  );
}
