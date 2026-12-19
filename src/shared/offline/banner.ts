// Offline notice on every page (injected into each HTML entry by vite.config.ts).
// Plain DOM, no React: it must work on every page, the hub included, without
// touching their code. It sits above the page (not floating), so it never
// covers a card or a button.

const ID = "ep-offline-banner";

export const OFFLINE_TITLE = "You're offline";
export const OFFLINE_TEXT =
  "Practice still works, but your results and saved words won't be saved or updated until you're back online.";

function build(doc: Document): HTMLElement {
  const bar = doc.createElement("div");
  bar.id = ID;
  bar.setAttribute("role", "status");
  bar.style.cssText =
    "display:flex;align-items:flex-start;gap:10px;padding:10px 16px;background:#fff4e5;border-bottom:1px solid #f5c98f;color:#5c3a0d;font:14px/1.4 Inter,system-ui,sans-serif";

  const text = doc.createElement("p");
  text.style.cssText = "margin:0;flex:1";
  const title = doc.createElement("strong");
  title.textContent = `${OFFLINE_TITLE}. `;
  text.append(title, doc.createTextNode(OFFLINE_TEXT));

  const close = doc.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Hide");
  close.textContent = "×";
  close.style.cssText =
    "border:0;background:none;color:inherit;font-size:20px;line-height:1;padding:0 4px;cursor:pointer";
  close.addEventListener("click", () => bar.remove());

  bar.append(text, close);
  return bar;
}

/** Shows the notice while offline, hides it when the connection is back. Returns a stop function. */
export function mountOfflineBanner(win: Window = window): () => void {
  const doc = win.document;
  const update = () => {
    const shown = doc.getElementById(ID);
    if (win.navigator.onLine) shown?.remove();
    else if (!shown) doc.body.prepend(build(doc));
  };
  update();
  win.addEventListener("online", update);
  win.addEventListener("offline", update);
  return () => {
    win.removeEventListener("online", update);
    win.removeEventListener("offline", update);
  };
}
