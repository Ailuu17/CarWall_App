const CACHE_VERSION = "v3";
const SHELL_CACHE = `carwall-shell-${CACHE_VERSION}`;
const ASSETS_CACHE = `carwall-assets-${CACHE_VERSION}`;
const ACTIVE_CACHES = [SHELL_CACHE, ASSETS_CACHE];
const MAX_ASSET_CACHE_ENTRIES = 30;
const BASE_URL = new URL("./", self.location.href);
const basePath = BASE_URL.pathname;

const APP_SHELL = [
  BASE_URL.href,
  `${BASE_URL.href}index.html`,
  `${BASE_URL.href}manifest.webmanifest`,
  `${BASE_URL.href}favicon.png`,
  `${BASE_URL.href}icons/icon-192.png`,
  `${BASE_URL.href}icons/icon-512.png`,
  `${BASE_URL.href}assets/logo_circular.png`,
  `${BASE_URL.href}assets/logo_cuadrado.jpg`,
  `${BASE_URL.href}assets/logo_sin_fondo.png`,
];
const INDEX_URL = `${BASE_URL.href}index.html`;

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
      await cache.put(INDEX_URL, response.clone());
    }
    return response;
  } catch {
    return (
      (await caches.match(request)) ||
      (await caches.match(INDEX_URL)) ||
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
    url.pathname.startsWith(`${basePath}assets/`) && /\.(js|css)$/i.test(url.pathname);

  event.respondWith(
    isViteBundle
      ? cacheFirstAsset(request, ASSETS_CACHE, MAX_ASSET_CACHE_ENTRIES)
      : cacheFirstAsset(request, SHELL_CACHE),
  );
});
