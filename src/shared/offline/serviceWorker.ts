// Source of the service worker (dist/sw.js), written at build time by the
// `offlineServiceWorker` plugin in vite.config.ts.
//
// - Install: stores every page (hub, activities, account) with its JS/CSS, the
//   icons and the manifest, so the installed app opens and practises without
//   internet. Word recordings (public/audio) are not stored: offline,
//   speakWord falls back to the device voice.
// - Page loads: network first, so a deploy reaches phones on the next online
//   visit. Offline, or after 4 s on a bad connection, the stored page answers
//   (the ?topic= part is ignored, so Moodle deep links open offline too).
// - Other files of this site: the stored copy first, else the network.
// - Google Fonts: stored copy, refreshed in the background.
// - Supabase, Google Tag Manager and every other site: untouched, so no
//   request with a login token is ever stored.

/** URL path of a built file: apps/<name>/index.html is served at /<name>/. */
export function servedPath(file: string): string {
  const f = file.replace(/^\/+/, "");
  const app = /^apps\/([^/]+)\/index\.html$/.exec(f);
  if (app) return `/${app[1]}/`;
  if (f === "index.html") return "/";
  return `/${f}`;
}

export function serviceWorkerSource(version: string, files: readonly string[]): string {
  const precache = [...new Set(files.map(servedPath))].filter((p) => p !== "/sw.js");
  return `// Generated at build time by vite.config.ts (src/shared/offline/serviceWorker.ts). Do not edit.
const VERSION = ${JSON.stringify(version)};
const CACHE = "ep-app-" + VERSION;
const FONTS = "ep-fonts";
const PRECACHE = ${JSON.stringify(precache)};
const SLOW_MS = 4000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("ep-app-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function pageKey(url) {
  return url.pathname.endsWith("/") || url.pathname.includes(".") ? url.pathname : url.pathname + "/";
}

async function storedPage(url) {
  return (await caches.match(pageKey(url), { ignoreSearch: true })) || (await caches.match("/"));
}

async function page(request) {
  const url = new URL(request.url);
  const network = fetch(request).then(async (response) => {
    if (response.ok && !response.redirected && (response.headers.get("content-type") || "").includes("text/html")) {
      const cache = await caches.open(CACHE);
      await cache.put(pageKey(url), response.clone());
    }
    return response;
  });
  network.catch(() => {}); // a late failure after the stored page answered is not an error
  const slow = new Promise((resolve) => setTimeout(() => resolve(null), SLOW_MS));
  try {
    const first = await Promise.race([network, slow]);
    if (first) return first;
    const stored = await storedPage(url);
    return stored || (await network);
  } catch (err) {
    const stored = await storedPage(url);
    if (stored) return stored;
    throw err;
  }
}

async function file(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

async function font(event) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(event.request);
  const refresh = fetch(event.request)
    .then((response) => {
      if (response.ok || response.type === "opaque") return cache.put(event.request, response.clone()).then(() => response);
      return response;
    })
    .catch(() => null);
  if (hit) {
    event.waitUntil(refresh);
    return hit;
  }
  const response = await refresh;
  return response || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(font(event));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js" || url.pathname.startsWith("/audio/")) return;
  if (request.mode === "navigate") {
    event.respondWith(page(request));
    return;
  }
  event.respondWith(file(request));
});
`;
}
