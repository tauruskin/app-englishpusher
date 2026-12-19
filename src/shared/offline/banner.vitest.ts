import { afterEach, describe, expect, it, vi } from "vitest";
import { mountOfflineBanner, OFFLINE_TEXT } from "./banner.ts";

function setOnline(value: boolean) {
  vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(value);
  window.dispatchEvent(new Event(value ? "online" : "offline"));
}

describe("offline banner", () => {
  let stop: (() => void) | null = null;
  afterEach(() => {
    stop?.();
    stop = null;
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("shows nothing online", () => {
    stop = mountOfflineBanner();
    expect(document.querySelector('[role="status"]')).toBeNull();
  });

  it("says the results won't be saved while offline, and goes away online", () => {
    stop = mountOfflineBanner();
    setOnline(false);
    const bar = document.querySelector('[role="status"]');
    expect(bar?.textContent).toContain("You're offline");
    expect(bar?.textContent).toContain(OFFLINE_TEXT);
    setOnline(true);
    expect(document.querySelector('[role="status"]')).toBeNull();
  });

  it("shows on load when the page opens offline, once", () => {
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    stop = mountOfflineBanner();
    window.dispatchEvent(new Event("offline"));
    expect(document.querySelectorAll('[role="status"]')).toHaveLength(1);
  });

  it("can be hidden", () => {
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    stop = mountOfflineBanner();
    (document.querySelector('[aria-label="Hide"]') as HTMLButtonElement).click();
    expect(document.querySelector('[role="status"]')).toBeNull();
  });
});
