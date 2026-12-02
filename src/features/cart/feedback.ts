"use client";

import { useSyncExternalStore } from "react";

/** مدت نمایش پیام روی صفحه */
export const TOAST_MS = 3500;
const SOUND_KEY = "cart-sound";

export type AddedState = { id: number; text: string };

const IDLE: AddedState = { id: 0, text: "" };
let state: AddedState = IDLE;
const listeners = new Set<() => void>();

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const emit = () => listeners.forEach((l) => l());

/** صدا روشن است مگر کاربر خاموشش کرده باشد (کلید cart-sound=off در مرورگر). */
export function isSoundEnabled(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean) {
  try {
    window.localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    // حافظه در دسترس نیست؛ مهم نیست.
  }
}

let audio: AudioContext | null = null;

/** بیپ کوتاه و نرم دو نتی؛ بدون فایل صوتی. */
function playBeep() {
  try {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    audio ??= new Ctx();
    const ctx = audio;
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = t + i * 0.09;
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.16);
    });
  } catch {
    // مرورگر اجازه‌ی صدا نداد؛ پیام و حرکت همچنان نشان داده می‌شوند.
  }
}

/** بعد از اضافه‌شدن موفق به سبد صدا بزن، لرزش بده و پیام را نشان بده. */
export function announceAdded(text: string) {
  if (typeof window === "undefined") return;
  if (isSoundEnabled()) playBeep();
  try {
    navigator.vibrate?.(35);
  } catch {
    // پشتیبانی نمی‌شود.
  }
  state = { id: state.id + 1, text };
  emit();
}

export function dismissAdded() {
  if (state.text === "") return;
  state = { id: state.id, text: "" };
  emit();
}

export const getAddedState = () => state;
export const getAddedServerState = () => IDLE;

export function useAddedState(): AddedState {
  return useSyncExternalStore(subscribe, getAddedState, getAddedServerState);
}

/** شمارنده‌ی افزودن‌ها؛ برای حرکت آیکون سبد. */
export function useAddedTick(): number {
  return useSyncExternalStore(
    subscribe,
    () => state.id,
    () => 0,
  );
}
