/**
 * First-party, cookieless analytics. Sends what page was read, for how long, how far
 * down, and which links were clicked to our own /api/t. Nothing is stored on the device.
 * Respects Global Privacy Control, and does nothing inside frames or automated browsers.
 */
const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
const off = nav.globalPrivacyControl === true || nav.webdriver || window.top !== window || location.pathname.startsWith("/admin");

const URL_T = "/api/t";
let viewId: number | null = null;
let queue: Record<string, unknown>[] = [];
let active = 0;
let lastInput = Date.now();
let maxScroll = 0;
let sentActive = -1;
let clicks = 0;
const seenInputs = new Set<string>();

function beacon(body: Record<string, unknown>) {
  if (off) return;
  if (viewId === null) { queue.push(body); return; }
  const s = JSON.stringify({ ...body, v: viewId });
  if (!(navigator.sendBeacon && navigator.sendBeacon(URL_T, s))) {
    void fetch(URL_T, { method: "POST", body: s, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => {});
  }
}

function pageview() {
  viewId = null;
  active = 0; maxScroll = 0; sentActive = -1; clicks = 0;
  const q = new URLSearchParams(location.search);
  const navType = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
  const body = {
    t: "pv",
    p: location.pathname,
    ti: document.title.replace(/ · ethfi$/, ""),
    r: document.referrer,
    nav: navType,
    u: { s: q.get("utm_source") ?? q.get("ref") ?? undefined, m: q.get("utm_medium") ?? undefined, c: q.get("utm_campaign") ?? undefined, t: q.get("utm_term") ?? undefined, n: q.get("utm_content") ?? undefined },
    sw: screen.width, sh: screen.height, vw: innerWidth,
    l: navigator.language,
    z: Intl.DateTimeFormat().resolvedOptions().timeZone,
    th: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  };
  fetch(URL_T, { method: "POST", body: JSON.stringify(body), keepalive: true, headers: { "content-type": "text/plain" } })
    .then((r) => (r.ok && r.status === 200 ? r.json() : null))
    .then((j: { v?: number } | null) => {
      if (!j?.v) { queue = []; return; }
      viewId = j.v;
      const q2 = queue; queue = [];
      q2.forEach(beacon);
    })
    .catch(() => {});
}

function scrollPct() {
  const d = document.documentElement;
  const h = d.scrollHeight - innerHeight;
  return h <= 0 ? 100 : Math.min(100, Math.round((scrollY / h) * 100));
}

function flush() {
  if (active === sentActive && maxScroll === 0) return;
  sentActive = active;
  beacon({ t: "eng", a: active, s: maxScroll });
}

/** The part of the page a link sits in, for "which placement earns". */
function place(el: Element): string {
  const p = el.closest<HTMLElement>("[data-place]");
  if (p?.dataset.place) return p.dataset.place;
  const s = el.closest("section[aria-labelledby], section[id], aside, header, footer, nav");
  if (!s) return "body";
  return (s.getAttribute("aria-labelledby") ?? s.id ?? s.tagName.toLowerCase()).slice(0, 40);
}

function label(el: Element): string {
  const t = (el.getAttribute("aria-label") ?? (el as HTMLElement).innerText ?? el.textContent ?? "").replace(/\s+/g, " ").replace(/partner$/i, "").trim();
  return t.slice(0, 80);
}

if (!off) {
  pageview();
  addEventListener("pageshow", (e) => { if ((e as PageTransitionEvent).persisted) pageview(); });

  for (const ev of ["pointerdown", "keydown", "scroll", "touchstart", "wheel"]) addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true, capture: true });
  addEventListener("scroll", () => { maxScroll = Math.max(maxScroll, scrollPct()); }, { passive: true });
  setInterval(() => {
    if (document.visibilityState === "visible" && Date.now() - lastInput < 30_000) active += 1000;
  }, 1000);
  setInterval(() => { if (document.visibilityState === "visible") flush(); }, 60_000);
  addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  addEventListener("pagehide", flush);

  document.addEventListener("click", (e) => {
    if (clicks++ > 80) return;
    const t = e.target as Element | null;
    if (!t || !(t instanceof Element)) return;
    const a = t.closest<HTMLAnchorElement>("a[href]");
    const interactive = a ?? t.closest("button, summary, label, input, select, [role=button]");
    const d = document.documentElement;
    const pos = { x: Math.round((e.pageX / Math.max(1, d.scrollWidth)) * 1000), y: Math.round(e.pageY), h: d.scrollHeight, w: innerWidth };
    if (a) {
      const u = new URL(a.href, location.href);
      const aff = a.dataset.aff;
      if (aff || a.rel.split(/\s+/).includes("sponsored")) beacon({ t: "c", k: "aff", tg: aff ?? u.hostname, pl: place(a), lb: label(a), ...pos });
      else if (u.origin !== location.origin) beacon({ t: "c", k: "out", tg: u.hostname.replace(/^www\./, ""), pl: place(a), lb: label(a), ...pos });
      else beacon({ t: "c", k: "in", tg: u.pathname + (u.hash || ""), pl: place(a), lb: label(a), ...pos });
      maxScroll = Math.max(maxScroll, scrollPct());
      flush();
    } else {
      beacon({ t: "c", k: "el", tg: interactive ? interactive.tagName.toLowerCase() : "none", pl: place(t), lb: interactive ? label(interactive) : "", ...pos });
    }
  }, { capture: true });

  document.addEventListener("toggle", (e) => {
    const d = e.target as HTMLDetailsElement;
    if (!(d instanceof HTMLDetailsElement) || !d.open) return;
    const s = d.querySelector("summary");
    beacon({ t: "ev", n: d.classList.contains("mnav") ? "menu-open" : "open", val: s ? label(s) : "" });
  }, { capture: true });

  document.addEventListener("change", (e) => {
    const i = e.target as HTMLInputElement;
    if (i?.type === "checkbox") beacon({ t: "ev", n: i.checked ? "tick" : "untick", val: label(i.closest("label, li") ?? i) });
  }, { capture: true });

  document.addEventListener("input", (e) => {
    const i = e.target as HTMLInputElement;
    const key = i?.id || i?.name;
    if (!key || i.type === "checkbox" || i.type === "email" || seenInputs.has(key)) return;
    seenInputs.add(key);
    beacon({ t: "ev", n: "tool", val: key });
  }, { capture: true });

  document.addEventListener("submit", (e) => {
    const f = e.target as HTMLFormElement;
    beacon({ t: "ev", n: "submit", val: (f.getAttribute("action") ?? f.id ?? "form").slice(0, 60) });
  }, { capture: true });

  document.addEventListener("copy", () => beacon({ t: "ev", n: "copy", val: location.pathname }));
}
