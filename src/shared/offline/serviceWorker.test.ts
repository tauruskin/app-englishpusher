import { test } from "node:test";
import assert from "node:assert/strict";
import { servedPath, serviceWorkerSource } from "./serviceWorker.ts";

const precacheOf = (src: string): string[] => JSON.parse(/const PRECACHE = (\[.*\]);/.exec(src)?.[1] ?? "[]");

test("pages are stored at the address they are served from", () => {
  assert.equal(servedPath("index.html"), "/");
  assert.equal(servedPath("apps/b1-flashcards/index.html"), "/b1-flashcards/");
  assert.equal(servedPath("assets/index-1a2b.js"), "/assets/index-1a2b.js");
  assert.equal(servedPath("/logo.png"), "/logo.png");
});

test("stores every page and file once, never the worker itself", () => {
  const src = serviceWorkerSource("abc123", [
    "index.html",
    "apps/b1-flashcards/index.html",
    "apps/account/index.html",
    "assets/index-1a2b.js",
    "manifest.json",
    "sw.js",
    "assets/index-1a2b.js",
  ]);
  assert.deepEqual(precacheOf(src), ["/", "/b1-flashcards/", "/account/", "/assets/index-1a2b.js", "/manifest.json"]);
  assert.ok(src.includes('const VERSION = "abc123";'));
});

test("leaves Supabase, other sites, recordings and non-GET requests alone", () => {
  const src = serviceWorkerSource("v", []);
  assert.ok(src.includes('if (request.method !== "GET") return;'));
  assert.ok(src.includes("if (url.origin !== self.location.origin) return;"));
  assert.ok(src.includes('url.pathname.startsWith("/audio/")'));
});

test("is valid JavaScript", () => {
  assert.doesNotThrow(() => new Function(serviceWorkerSource("v", ["index.html"])));
});
