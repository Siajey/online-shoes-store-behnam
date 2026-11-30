/** مقصد دکمه: مسیر داخلی با «/» (نه «//») یا آدرس http(s). javascript: و مانند آن رد می‌شود. */
export function isSafeHref(href: string): boolean {
  return /^\/(?!\/)\S*$/.test(href) || /^https?:\/\/\S+$/i.test(href);
}
