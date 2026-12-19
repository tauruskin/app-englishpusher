// Generated at build time by vite.config.ts (src/shared/offline/serviceWorker.ts). Do not edit.
const VERSION = "1c901408fdfe";
const CACHE = "ep-app-" + VERSION;
const FONTS = "ep-fonts";
const PRECACHE = ["/a2-flashcards/","/a2-grammar-flashcards/","/a2-grammar/","/a2-trivia/","/a2-vocabulary/","/a2plus-flashcards/","/a2plus-grammar-flashcards/","/a2plus-grammar/","/a2plus-trivia/","/a2plus-vocabulary/","/account/","/b1-flashcards/","/b1-grammar-flashcards/","/b1-grammar/","/b1-trivia/","/b1-vocabulary/","/b1plus-flashcards/","/b1plus-grammar-flashcards/","/b1plus-grammar/","/b1plus-trivia/","/b1plus-vocabulary/","/b2plus-flashcards/","/b2plus-grammar-flashcards/","/b2plus-grammar/","/b2plus-trivia/","/b2plus-vocabulary/","/c1-business/","/c1-flashcards/","/c1-grammar-flashcards/","/c1-grammar/","/c1-trivia/","/progress/","/teacher/","/word-connections/","/assets/ActivityChoicePage-DOyDvo3Y.js","/assets/FlashcardDeck-Cumozs-X.js","/assets/FlashcardsPage-BF3CS3kb.js","/assets/TopicTileGrid-C5wVYnra.js","/assets/TriviaPage-ypJW8Y3t.js","/assets/TriviaSave-CkU2ifiu.js","/assets/VocabularyPage-otub6Z47.js","/assets/a2Flashcards-zYK9MJLR.js","/assets/a2Grammar-Bj5-q3Wz.js","/assets/a2GrammarFlashcards-CoxNVETM.js","/assets/a2Trivia-B4zaOZpp.js","/assets/a2Vocabulary-CsM8e4Ky.js","/assets/a2plusFlashcards-BGklZyMN.js","/assets/a2plusGrammar-Cy6-6vkZ.js","/assets/a2plusGrammarFlashcards-CauwqrlZ.js","/assets/a2plusTrivia-D3yCK-Fq.js","/assets/a2plusVocabulary-_Vp_RsAA.js","/assets/account-D1xkC1F_.js","/assets/api-DY4YCljX.js","/assets/arrow-left-right-Br9VaDit.js","/assets/arrow-right-BIaw1fFR.js","/assets/b1Flashcards-DKCv7MQT.js","/assets/b1Grammar-BF68C6Dp.js","/assets/b1GrammarFlashcards-nh7i5yG-.js","/assets/b1Trivia-u5zNaCBO.js","/assets/b1Vocabulary-CNb8x2a-.js","/assets/b1plusFlashcards-D4STKEdL.js","/assets/b1plusGrammar-w3GVrU8W.js","/assets/b1plusGrammarFlashcards-BN497m_U.js","/assets/b1plusTrivia-CVfzSfaX.js","/assets/b1plusVocabulary-B7yGCWbh.js","/assets/b2plusFlashcards-BtPSF8De.js","/assets/b2plusGrammar-zVBLTuXh.js","/assets/b2plusGrammarFlashcards-BJZVlzJ1.js","/assets/b2plusTrivia-D6-pNT0F.js","/assets/b2plusVocabulary-BUxK7op1.js","/assets/book-open-DRxYYrZm.js","/assets/boot-DZRHMjDZ.css","/assets/boot-N2lcnDvu.js","/assets/c1-shared-BqwZFZl9.css","/assets/c1Business-DEUgd8cY.js","/assets/c1Flashcards-qBN5jxaf.js","/assets/c1Grammar-CZOWfnIg.js","/assets/c1GrammarFlashcards-BnAeA4zR.js","/assets/c1Trivia-DHX7oEfY.js","/assets/clock-Dqn39zEA.js","/assets/confetti.module-oQXWb4Lk.js","/assets/credit-card-pxWod9mA.js","/assets/data-0iYLkUnB.js","/assets/index-BxhT3H1R.js","/assets/index-DUvkU_nG.js","/assets/index-WnaRERCY.css","/assets/level-C9XpXiDH.js","/assets/level-CwJZWQCN.js","/assets/level-D0qz0pU6.js","/assets/level-DYSd0PpU.js","/assets/level-RDlDrxlw.js","/assets/level-prACqiw_.js","/assets/levels-BLScLgG-.js","/assets/main-7z7XzolY.js","/assets/mount-BornAMdF.js","/assets/mount-CQYZxr7L.js","/assets/mount-Dfrd18xk.js","/assets/mount-bopuy-wQ.css","/assets/progress-DltbNsVk.js","/assets/progress-Dpq8KA7E.js","/assets/proxy-BPI9oG1o.js","/assets/rpc-5fVgaGVo.js","/assets/savedWords-BUyEF_Tg.js","/assets/send-vRmPz8qu.js","/assets/speakWord-DirYKAgf.js","/assets/star-CE6z-Xel.js","/assets/teacher-YvBZnVxG.js","/assets/teacher-celebrate-0ANAOa2E.js","/assets/teacher-celebrate-BZdiKvJu.png","/assets/teacher-correct-Dn9SzUGz.png","/assets/teacher-correct-Z75T6XeC.js","/assets/teacher-sad-CslUShZL.js","/assets/teacher-sad-D5f1TA8d.png","/assets/teacher-search-BsUECpoK.png","/assets/teacher-thinking-CJVQIU5c.js","/assets/teacher-thinking-KJk2isj5.png","/assets/teacher-trial-BkfAYN4h.png","/assets/trophy-CF7bmsd2.js","/assets/ui-cnClSZ12.js","/assets/volume-2-Cj9xk6Rr.js","/assets/volume-x-Coqoe1dt.js","/assets/wordConnections-BVoDytlk.js","/assets/wordConnections-DySFz0Sj.css","/assets/x-VYeVDTK7.js","/assets/zap-BTiiV_TN.js","/favicon.png","/icon_512.png","/","/logo.png","/manifest.json"];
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
