"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ordersCopy as t } from "../copy";
import { CheckIcon, CopyIcon } from "./order-icons";

/** کپی کد رهگیری در کلیپ‌بورد. اگر مرورگر اجازه ندهد بی‌صدا رد می‌شود. */
export function CopyCodeButton({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={done ? "text-ok h-8 px-3 text-xs" : "h-8 px-3 text-xs"}
      aria-live="polite"
      onClick={() => {
        void navigator.clipboard
          ?.writeText(value)
          .then(() => {
            setDone(true);
            setTimeout(() => setDone(false), 2000);
          })
          .catch(() => undefined);
      }}
    >
      {done ? <CheckIcon /> : <CopyIcon />}
      {done ? t.copied : t.copyCode}
    </Button>
  );
}
