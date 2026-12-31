const CACHE_VERSION = "v3";
const SHELL_CACHE = `carwall-shell-${CACHE_VERSION}`;
const ASSETS_CACHE = `carwall-assets-${CACHE_VERSION}`;
const ACTIVE_CACHES = [SHELL_CACHE, ASSETS_CACHE];
const MAX_ASSET_CACHE_ENTRIES = 30;

const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/favicon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/assets/logo_circular.png",
  "/assets/logo_cuadrado.jpg",
  "/assets/logo_sin_fondo.png",
];

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  const excess = keys.length - maxEntries;
  if (excess <= 0) return;

  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(SHELL_CACHE);
      await cache.put("/index.html", response.clone());
    }
    return response;
  } catch {
    return (
      (await caches.match(request)) ||
      (await caches.match("/index.html")) ||
      Response.error()
    );
  }
}

async function cacheFirstAsset(request, cacheName, maxEntries = null) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      await cache.put(request, response.clone());
      if (maxEntries) {
        await trimCache(cacheName, maxEntries);
      }
    }
    return response;
  } catch {
    return Response.error();
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(APP_SHELL)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !ACTIVE_CACHES.includes(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  const isViteBundle =
    url.pathname.startsWith("/assets/") && /\.(js|css)$/i.test(url.pathname);

  event.respondWith(
    isViteBundle
      ? cacheFirstAsset(request, ASSETS_CACHE, MAX_ASSET_CACHE_ENTRIES)
      : cacheFirstAsset(request, SHELL_CACHE),
  );
});
