import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";
import { resolve } from "path";
import { copyFileSync, mkdirSync, rmSync, existsSync, writeFileSync, readFileSync, readdirSync, statSync } from "fs";
import { createHash } from "crypto";
import type { Plugin } from "vite";
import { serviceWorkerSource } from "./src/shared/offline/serviceWorker.ts";
import grammarTopics from "./src/grammar/topics/index.ts";
import { liveGrammarLevels } from "./src/grammar/levels.ts";

const APPS = [
  "account",
  "teacher",
  "progress",
  "a2-flashcards",
  "a2-trivia",
  "a2-vocabulary",
  "a2plus-flashcards",
  "a2plus-trivia",
  "a2plus-vocabulary",
  "b1-trivia",
  "b1-flashcards",
  "b1-vocabulary",
  "b1plus-flashcards",
  "b1plus-trivia",
  "b1plus-vocabulary",
  "b2plus-flashcards",
  "b2plus-trivia",
  "b2plus-vocabulary",
  "c1-business",
  "c1-flashcards",
  "c1-trivia",
  "word-connections",
  "a2-grammar",
  "a2plus-grammar",
  "b1-grammar",
  "b1plus-grammar",
  "b2plus-grammar",
  "c1-grammar",
  "a2-grammar-flashcards",
  "a2plus-grammar-flashcards",
  "b1-grammar-flashcards",
  "b1plus-grammar-flashcards",
  "b2plus-grammar-flashcards",
  "c1-grammar-flashcards",
];

// Dev server middleware: rewrite /<app>/* → /apps/<app>/*
// so local dev URLs match the deployed URLs exactly.
function devRewritePlugin() {
  return {
    name: "dev-rewrite-app-paths",
    configureServer(server: import("vite").ViteDevServer) {
      server.middlewares.use((req, _res, next) => {
        if (req.url) {
          for (const app of APPS) {
            if (req.url === `/${app}` || req.url?.startsWith(`/${app}/`) || req.url?.startsWith(`/${app}?`)) {
              req.url = req.url.replace(`/${app}`, `/apps/${app}`);
              break;
            }
          }
        }
        next();
      });
    },
  };
}

// After build, move dist/apps/<name>/index.html → dist/<name>/index.html
// so deployed URLs stay as /<name>/ even though source lives in apps/
function remapAppPaths() {
  return {
    name: "remap-app-paths",
    closeBundle() {
      for (const app of APPS) {
        const src = resolve(__dirname, `dist/apps/${app}/index.html`);
        const destDir = resolve(__dirname, `dist/${app}`);
        if (existsSync(src)) {
          mkdirSync(destDir, { recursive: true });
          copyFileSync(src, resolve(destDir, "index.html"));
        }
      }
      const appsDir = resolve(__dirname, "dist/apps");
      if (existsSync(appsDir)) rmSync(appsDir, { recursive: true, force: true });
    },
  };
}

// Inject the Google Tag Manager container (GA4 + Clarity live inside it) into
// every HTML entry point. Build-only, so local dev visits are not tracked.
// Private pages show a person's results (teacher dashboard: student names and accuracy;
// progress: the student's own results), so they must never load GTM / Clarity session recording.
const GTM_ID = "GTM-KJVX8GRG";
// Keep in sync with PRIVATE_PAGES in scripts/check-private-pages.mjs (the build asserts these pages have no GTM).
const PRIVATE_APPS = ["teacher", "progress"];
// Matches a private entry exactly: the absolute file, or the server path /apps/<name>[/index.html].
// Nothing looser, so a checkout folder named "teacher" cannot strip GTM from other pages.
// Only the server path (ctx.path) can carry a query/hash; a file name may legally contain '#'.
const normPath = (p: string) => p.replace(/\\/g, "/");
const PRIVATE_ENTRIES = new Set(
  PRIVATE_APPS.map((app) => normPath(resolve(__dirname, `apps/${app}/index.html`)).toLowerCase()),
);
const PRIVATE_PATH = new RegExp(`^/apps/(${PRIVATE_APPS.join("|")})(/(index\\.html)?)?$`);
function isPrivatePage(ctx?: { filename?: string; path?: string }): boolean {
  if (ctx?.filename && PRIVATE_ENTRIES.has(normPath(ctx.filename).toLowerCase())) return true;
  return ctx?.path !== undefined && PRIVATE_PATH.test(normPath(ctx.path).split(/[?#]/)[0]);
}
function injectGtm() {
  return {
    name: "inject-gtm",
    apply: "build" as const,
    transformIndexHtml(_html: string, ctx?: { filename?: string; path?: string }) {
      if (isPrivatePage(ctx)) return [];
      return [
        {
          tag: "script",
          injectTo: "head-prepend" as const,
          children: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
        },
        {
          tag: "noscript",
          injectTo: "body-prepend" as const,
          children: `<iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
        },
      ];
    },
  };
}

// Beta only: keep search engines away from the beta site. Cloudflare Workers Builds sets
// WORKERS_CI=1 and its static-assets server reads dist/_headers. GitHub Actions (production)
// never sets it, so the live site stays indexable.
function betaNoindex() {
  return {
    name: "beta-noindex",
    apply: "build" as const,
    closeBundle() {
      if (!process.env.WORKERS_CI) return;
      writeFileSync(resolve(__dirname, "dist/_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n");
    },
  };
}

// Offline mode (src/shared/offline/). Every page gets the offline notice and
// registers the service worker; the build writes dist/sw.js with the list of
// files to store. public/audio is left out (thousands of recordings; offline,
// words fall back to the device voice).
const OFFLINE_BOOT = "/src/shared/offline/boot.ts";
function offlineBoot(): Plugin {
  return {
    name: "offline-boot",
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.replace("</body>", `  <script type="module" src="${OFFLINE_BOOT}"></script>\n  </body>`),
    },
  };
}
function publicFiles(dir: string, base = dir): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = resolve(dir, name);
    if (statSync(p).isDirectory()) return name === "audio" && dir === base ? [] : publicFiles(p, base);
    return [p.slice(base.length + 1).split("\\").join("/")];
  });
}
function offlineServiceWorker(): Plugin {
  return {
    name: "offline-service-worker",
    apply: "build",
    // after Vite has added the HTML pages to the bundle
    enforce: "post",
    generateBundle(_options, bundle) {
      const publicDir = resolve(__dirname, "public");
      const hash = createHash("sha256");
      const files: string[] = [];
      for (const [name, item] of Object.entries(bundle)) {
        if (name.endsWith(".map")) continue;
        files.push(name);
        hash.update(name).update(item.type === "chunk" ? item.code : item.source);
      }
      for (const name of publicFiles(publicDir)) {
        files.push(name);
        hash.update(name).update(readFileSync(resolve(publicDir, name)));
      }
      files.sort();
      // changes with any file's content, so phones get the new version after each deploy
      const version = hash.digest("hex").slice(0, 12);
      this.emitFile({ type: "asset", fileName: "sw.js", source: serviceWorkerSource(version, files) });
    },
  };
}

export default defineConfig({
  plugins: [react(), ViteImageOptimizer({ png: { quality: 80 } }), devRewritePlugin(), remapAppPaths(), injectGtm(), betaNoindex(), offlineBoot(), offlineServiceWorker()],
  base: process.env.VITE_BASE_PATH || "/",
  // Levels with grammar topics, fixed at build time (hub Grammar cards). See src/globals.d.ts.
  define: {
    __GRAMMAR_LIVE_LEVELS__: JSON.stringify(liveGrammarLevels(grammarTopics)),
  },
  build: {
    rollupOptions: {
      input: {
        main:            resolve(__dirname, "index.html"),
        account:         resolve(__dirname, "apps/account/index.html"),
        teacher:         resolve(__dirname, "apps/teacher/index.html"),
        progress:        resolve(__dirname, "apps/progress/index.html"),
        wordConnections: resolve(__dirname, "apps/word-connections/index.html"),
        a2Grammar:       resolve(__dirname, "apps/a2-grammar/index.html"),
        a2plusGrammar:   resolve(__dirname, "apps/a2plus-grammar/index.html"),
        b1Grammar:       resolve(__dirname, "apps/b1-grammar/index.html"),
        b1plusGrammar:   resolve(__dirname, "apps/b1plus-grammar/index.html"),
        b2plusGrammar:   resolve(__dirname, "apps/b2plus-grammar/index.html"),
        c1Grammar:       resolve(__dirname, "apps/c1-grammar/index.html"),
        a2GrammarFlashcards: resolve(__dirname, "apps/a2-grammar-flashcards/index.html"),
        a2plusGrammarFlashcards: resolve(__dirname, "apps/a2plus-grammar-flashcards/index.html"),
        b1GrammarFlashcards: resolve(__dirname, "apps/b1-grammar-flashcards/index.html"),
        b1plusGrammarFlashcards: resolve(__dirname, "apps/b1plus-grammar-flashcards/index.html"),
        b2plusGrammarFlashcards: resolve(__dirname, "apps/b2plus-grammar-flashcards/index.html"),
        c1GrammarFlashcards: resolve(__dirname, "apps/c1-grammar-flashcards/index.html"),
        c1Trivia:        resolve(__dirname, "apps/c1-trivia/index.html"),
        c1Business:      resolve(__dirname, "apps/c1-business/index.html"),
        c1Flashcards:    resolve(__dirname, "apps/c1-flashcards/index.html"),
        b1Flashcards:    resolve(__dirname, "apps/b1-flashcards/index.html"),
        a2Flashcards:    resolve(__dirname, "apps/a2-flashcards/index.html"),
        a2Trivia:        resolve(__dirname, "apps/a2-trivia/index.html"),
        a2Vocabulary:    resolve(__dirname, "apps/a2-vocabulary/index.html"),
        a2plusFlashcards: resolve(__dirname, "apps/a2plus-flashcards/index.html"),
        a2plusTrivia:    resolve(__dirname, "apps/a2plus-trivia/index.html"),
        a2plusVocabulary: resolve(__dirname, "apps/a2plus-vocabulary/index.html"),
        b1Trivia:        resolve(__dirname, "apps/b1-trivia/index.html"),
        b1Vocabulary:    resolve(__dirname, "apps/b1-vocabulary/index.html"),
        b1plusFlashcards: resolve(__dirname, "apps/b1plus-flashcards/index.html"),
        b1plusTrivia:    resolve(__dirname, "apps/b1plus-trivia/index.html"),
        b1plusVocabulary: resolve(__dirname, "apps/b1plus-vocabulary/index.html"),
        b2plusFlashcards: resolve(__dirname, "apps/b2plus-flashcards/index.html"),
        b2plusTrivia:    resolve(__dirname, "apps/b2plus-trivia/index.html"),
        b2plusVocabulary: resolve(__dirname, "apps/b2plus-vocabulary/index.html"),
      },
    },
  },
  server: {
    host: true,
    watch: {
      usePolling: true,
    },
  },
});
