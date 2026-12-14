/* Kuźnia Formy — service worker (PWA). Wersja pamięci podręcznej: __VERSION__ */
"use strict";
const VER = "__VERSION__";
const CORE = "kf-core-" + VER, RUN = "kf-run-" + VER;
const CORE_URLS = __CORE__;
const WARM_URLS = __WARM__;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CORE).then((c) => Promise.all(CORE_URLS.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => { /* pojedynczy brak nie blokuje instalacji */ })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (k.startsWith("kf-core-") || k.startsWith("kf-run-")) && k !== CORE && k !== RUN).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", (e) => {
  if (!e.data || e.data.type !== "warm") return;
  e.waitUntil(caches.open(RUN).then(async (c) => { for (const u of WARM_URLS) { try { if (!(await c.match(u))) await c.add(u); } catch (err) { /* offline */ } } }));
});

const isVideo = (req, url) => /\.(mp4|ogg)$/i.test(url.pathname) || req.destination === "video";

async function fromCache(req) { return (await caches.open(CORE).then((c) => c.match(req, { ignoreSearch: true }))) || (await caches.open(RUN).then((c) => c.match(req, { ignoreSearch: true }))); }

// Safari wymaga obsługi nagłówka Range dla <video> — wycinamy fragment z zapisanej, pełnej odpowiedzi
async function rangeResponse(req, full) {
  const buf = await full.arrayBuffer(), size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  let s = m && m[1] ? parseInt(m[1], 10) : 0, e2 = m && m[2] ? parseInt(m[2], 10) : size - 1;
  if (m && !m[1] && m[2]) { s = Math.max(0, size - parseInt(m[2], 10)); e2 = size - 1; }
  e2 = Math.min(e2, size - 1);
  return new Response(buf.slice(s, e2 + 1), { status: 206, statusText: "Partial Content", headers: { "Content-Type": full.headers.get("Content-Type") || "video/mp4", "Content-Range": `bytes ${s}-${e2}/${size}`, "Content-Length": String(e2 - s + 1), "Accept-Ranges": "bytes" } });
}
const pendingVid = new Set();
async function videoFetch(req, url) {
  const key = url.origin + url.pathname;
  const hit = await fromCache(new Request(key));
  if (hit) return req.headers.has("range") ? rangeResponse(req, hit.clone()) : hit;
  // brak w pamięci: pierwsze odtwarzanie idzie z sieci, a w tle zapisujemy cały plik (leniwie, tylko oglądane filmy)
  if (!pendingVid.has(key)) {
    pendingVid.add(key);
    fetch(key).then((r) => { if (r.ok && r.status === 200) return caches.open(RUN).then((c) => c.put(key, r)); }).catch(() => { /* brak */ }).finally(() => pendingVid.delete(key));
  }
  return fetch(req);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // API AI i zewnętrzne strony — zawsze prosto z sieci
  if (isVideo(req, url)) { e.respondWith(videoFetch(req, url)); return; }
  if (req.mode === "navigate") { // dokument: najpierw sieć (aktualizacje), offline → zapisany index
    const page = /kreator\.html$/.test(url.pathname) ? "kreator.html" : "index.html";
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CORE).then((c) => c.put(new Request(page), cp)); } return r; }).catch(() => caches.open(CORE).then((c) => c.match(page, { ignoreSearch: true }))));
    return;
  }
  // zasoby statyczne: z pamięci, w tle odświeżenie (stale-while-revalidate)
  e.respondWith(fromCache(req).then((hit) => {
    const net = fetch(req).then((r) => { if (r.ok && r.status === 200) { const cp = r.clone(); caches.open(RUN).then((c) => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
