import { authStore } from "@/features/auth/auth-store";
import { cartServerApi } from "./server/api";
import { announceAdded } from "./feedback";
import { cartCopy } from "./copy";
import { createCartService } from "./service";
import { createCartStore } from "./store";

const local = createCartStore({
  getStorage: () => (typeof window === "undefined" ? null : window.localStorage),
  target: typeof window === "undefined" ? null : window,
});

/** نمونه‌ی اصلی برنامه: همه‌ی بخش‌های سایت سبد را فقط از اینجا می‌گیرند. */
const base = createCartService({ local, server: cartServerApi, auth: authStore });

/** همان سرویس سبد؛ فقط بعد از هر افزودن موفق، صدا/لرزش/پیام را هم راه می‌اندازد. */
export const cartStore: typeof base = {
  ...base,
  async add(...args: Parameters<typeof base.add>) {
    const result = await base.add(...args);
    if (result.ok) announceAdded(cartCopy.added(args[0].name));
    return result;
  },
};
