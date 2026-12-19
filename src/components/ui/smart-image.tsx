"use client";

import Image, { type ImageProps } from "next/image";
import { useCallback, useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { ImagePlaceholder } from "./image-placeholder";

type Status = "loading" | "loaded" | "error";

/**
 * وضعیت بارگذاری یک تصویر. اگر تصویر پیش از hydrate کامل شده باشد (کش مرورگر)،
 * onLoad دیگر اجرا نمی‌شود؛ پس هنگام نصب `complete` هم بررسی می‌شود.
 */
function useImageStatus() {
  const [status, setStatus] = useState<Status>("loading");
  const ref = useCallback((el: HTMLImageElement | null) => {
    if (el?.complete) setStatus(el.naturalWidth > 0 ? "loaded" : "error");
  }, []);
  return {
    status,
    ref,
    onLoad: () => setStatus("loaded"),
    onError: () => setStatus("error"),
  };
}

type SmartImageProps = Omit<ImageProps, "fill" | "onLoad" | "onError" | "ref"> & {
  placeholderClassName?: string;
};

function Inner({ className, placeholderClassName, alt, ...props }: SmartImageProps) {
  const { status, ...handlers } = useImageStatus();
  return (
    <>
      {status !== "loaded" && (
        <ImagePlaceholder loading={status === "loading"} className={placeholderClassName} />
      )}
      <Image
        alt={alt}
        {...props}
        fill
        {...handlers}
        className={cn(className, status === "error" && "invisible")}
      />
    </>
  );
}

/**
 * تصویر با جای‌نگهدار: تا رسیدن تصویر (اینترنت کند) یا اگر نیامد، آیکن عکس دیده می‌شود.
 * مثل `<Image fill />` است و باید داخل عنصر `relative` با اندازه‌ی مشخص باشد.
 */
export function SmartImage(props: SmartImageProps) {
  // key: با عوض شدن آدرس، وضعیت از اول شروع می‌شود.
  return <Inner key={typeof props.src === "string" ? props.src : undefined} {...props} />;
}

type SmartImgProps = ImgHTMLAttributes<HTMLImageElement> & { placeholderClassName?: string };

function InnerImg({ className, placeholderClassName, alt, ...props }: SmartImgProps) {
  const { status, ...handlers } = useImageStatus();
  return (
    <>
      {status !== "loaded" && (
        <ImagePlaceholder loading={status === "loading"} className={placeholderClassName} />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={alt ?? ""}
        {...props}
        {...handlers}
        className={cn(className, status === "error" && "invisible")}
      />
    </>
  );
}

/** همان SmartImage برای `<img>` ساده (مثلاً داخل `<picture>`). */
export function SmartImg(props: SmartImgProps) {
  return <InnerImg key={typeof props.src === "string" ? props.src : undefined} {...props} />;
}
