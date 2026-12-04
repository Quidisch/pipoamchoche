/* Service Worker von pipoamchoche.ch
   - Seiten und Dateien der eigenen Website: zuerst aus dem Netz (damit Änderungen sofort ankommen),
     ohne Netz aus dem Zwischenspeicher.
   - Alles von anderen Adressen (Firebase, Google, Übersetzung) wird nicht angefasst und nie gespeichert.
   Bei Änderungen an dieser Datei VERSION erhöhen: dann wird der alte Zwischenspeicher gelöscht. */
const VERSION = "v38";
const CACHE = "pipo-" + VERSION;
const GRUNDSEITEN = [
  "/",
  "/schulzimmer/",
  "/schueler/",
  "/impressum/",
  "/datenschutz/",
  "/nutzungsbedingungen/",
  "/offline.html",
  "/fonts/fonts.css?v=1",
  "/favicon.svg?v=2",
  "/logo.svg?v=2",
  "/icon-192.png?v=3",
  "/schulzimmer/icon-192.png?v=3"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(GRUNDSEITEN.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("pipo-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            // Firebase & Co. nie speichern
  if (url.pathname.startsWith("/__/")) return;                  // Firebase-Anmeldeseiten
  if (url.pathname === "/sw.js") return;

  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        if (res && res.ok && res.type === "basic") {
          const kopie = res.clone();
          caches.open(CACHE).then((c) => c.put(req, kopie)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => {
          if (hit) return hit;
          if (req.mode === "navigate") {
            return caches.match(url.pathname, { ignoreSearch: true })
              .then((s) => s || caches.match("/offline.html"));
          }
          return caches.match(req, { ignoreSearch: true }).then((s) => s || Response.error());
        })
      )
  );
});
