import { afterEach, describe, expect, it, vi } from "vitest";
import { announceAdded, dismissAdded, getAddedServerState, getAddedState } from "./feedback";

describe("feedback سبد", () => {
  afterEach(() => {
    dismissAdded();
    vi.unstubAllGlobals();
  });

  it("روی سرور هیچ پیامی ندارد و بدون window بی‌اثر است", () => {
    expect(getAddedServerState().text).toBe("");
    announceAdded("x");
    expect(getAddedState().text).toBe("");
  });

  it("با window پیام و شمارنده را به‌روز می‌کند و dismiss پاک می‌کند", () => {
    vi.stubGlobal("window", {
      localStorage: { getItem: () => "off", setItem: () => {} },
    });
    vi.stubGlobal("navigator", { vibrate: vi.fn() });
    const before = getAddedState().id;
    announceAdded("«کفش» اضافه شد");
    expect(getAddedState()).toEqual({ id: before + 1, text: "«کفش» اضافه شد" });
    expect(navigator.vibrate).toHaveBeenCalled();
    dismissAdded();
    expect(getAddedState().text).toBe("");
  });
});
