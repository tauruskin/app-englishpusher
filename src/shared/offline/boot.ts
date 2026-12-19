// Loaded by every page (vite.config.ts injects it into each HTML entry).
import { mountOfflineBanner } from "./banner.ts";

mountOfflineBanner();

// Production only: the dev server has no sw.js, and a stale worker would hide code changes.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const register = () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Offline mode is a bonus: without the worker the site still works online.
    });
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}
