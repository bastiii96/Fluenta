/* Fluenta – Offline-Unterstützung (Service Worker).
   Version kommt aus js/version.js. Nichts hier von Hand hochzählen.

   Strategie:
   - Beim Installieren werden App und alle Inhalte der Version vorab gespeichert (Vorab-Cache).
   - Auch die Startseite kommt aus dem Cache derselben Version, sonst mischen sich nach einem Update alte Skripte mit neuer
     Seite (B-107). Neue Versionen erkennt der Browser daran, dass sich js/version.js geändert hat (bei jedem Start geprüft).
   - Grafiken (grafik/) liegen in einem eigenen Cache, der Updates überlebt (E-063).
   - Alles andere: aus dem Cache der aktuellen Version (schnell, offline), sonst Netz.
   - Neue Version wartet, bis die App sie übernimmt (js/main.js). Kein Neuladen mitten in der Lektion. */
importScripts("js/version.js", "grafik/liste.js");
const VERSION = self.FLUENTA_VERSION || "dev";
const CACHE = "fluenta-" + VERSION;
const Q = "?v=" + VERSION;
/* Grafiken (rund 4 MB) haben einen eigenen Speicher mit eigenem Stand: Ein Update der App lädt sie nur dann neu,
   wenn sich wirklich eine Grafik geändert hat. Liste und Stand schreibt tools/grafik-liste.mjs. */
const GRAFIK = self.FLUENTA_GRAFIK || { stand: "0", dateien: [] };
const GCACHE = "fluenta-grafik-" + GRAFIK.stand;

const SHELL = [
  "./",
  "index.html",
  "config.js",
  "manifest.webmanifest",
  "css/app.css",
  "css/world.css",
  "css/look.css",
  "fonts/figtree-latin-400-normal.woff2",
  "fonts/figtree-latin-600-normal.woff2",
  "fonts/fraunces-latin-700-normal.woff2",
  "grafik/liste.js",
  "img/icon.svg",
  "img/icon-192.png",
  "img/icon-512.png",
  "js/version.js",
  "js/util.js",
  "js/content.js",
  "js/store.js",
  "js/feel.js",
  "js/league.js",
  "js/check.js",
  "js/session.js",
  "js/art.js",
  "js/chart.js",
  "js/bilder.js",
  "js/scenes.js",
  "js/world.js",
  "js/games.js",
  "js/views.js",
  "js/main.js"
];

/* Inhaltsdateien aus den Manifesten lesen (dieselben Dateien, die auch die App lädt) */
const CONTENT = [];
try {
  let langs = [];
  let files = [];
  self.Fluenta = { languages: l => (langs = l || []), manifest: f => (files = f || []), pack() {}, curriculum() {}, story() {} };
  importScripts("content/languages.js");
  CONTENT.push("content/languages.js" + Q);
  for (const L of langs) {
    files = [];
    importScripts("content/" + L.folder + "/manifest.js");
    CONTENT.push("content/" + L.folder + "/manifest.js" + Q);
    for (const f of files) CONTENT.push("content/" + L.folder + "/" + f + Q);
  }
} catch (e) {
  /* Ohne Manifest: Inhalte werden beim ersten Laden zwischengespeichert */
}

self.addEventListener("install", e => {
  // einzeln, damit eine fehlende Datei nicht die ganze Installation verhindert
  const app = caches.open(CACHE).then(c => Promise.all(SHELL.concat(CONTENT).map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {}))));
  const pics = caches.open(GCACHE).then(c => Promise.all(GRAFIK.dateien.map(u => c.match(u).then(hit => hit || c.add(new Request(u, { cache: "no-cache" }))).catch(() => {}))));
  e.waitUntil(Promise.all([app, pics]));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith("fluenta-") && k !== CACHE && k !== GCACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", e => {
  if (e.data === "skipWaiting") self.skipWaiting();
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // Liga (Google) läuft direkt übers Netz

  if (req.mode === "navigate") {
    e.respondWith(
      caches
        .open(CACHE)
        .then(c => c.match("index.html").then(r => r || c.match("./")))
        .then(r => r || fetch(req))
    );
    return;
  }

  const pic = /\/grafik\/.+\.webp$/.test(url.pathname);
  e.respondWith(
    caches.open(pic ? GCACHE : CACHE).then(c =>
      c.match(req).then(
        hit =>
          hit ||
          fetch(req).then(res => {
            if (res.ok) c.put(req, res.clone());
            return res;
          })
      )
    )
  );
});
