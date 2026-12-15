/* OnFaitQuoi? — service worker : fonctionnement hors ligne + notifications. */
var CACHE = "onfaitquoi-v8";
var FICHIERS = ["./", "./index.html", "./styles.css", "./app.js", "./donnees.js", "./config.js", "./illustrations.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS); }));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Réseau d'abord (pour avoir les nouveaux événements), cache si hors ligne
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(function (r) {
    var copie = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copie); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match("./index.html"); }); }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(function (cs) {
    if (cs.length) return cs[0].focus();
    return self.clients.openWindow("./" + (e.notification.tag && e.notification.tag !== "test" ? "#e=" + e.notification.tag : ""));
  }));
});
