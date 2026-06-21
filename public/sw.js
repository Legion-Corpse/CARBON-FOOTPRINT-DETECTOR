// Carbon Baseline — Service Worker
// Strategy:
//   - /api/*              → network-only  (never cache API responses — data integrity)
//   - Navigation requests → network-first, offline page fallback
//   - Same-origin assets  → cache-first (versioned by CACHE_NAME)

const CACHE_NAME = "carbon-baseline-v1";

// Pages that are pre-cached on install so the app shell is available offline.
const PRECACHE_URLS = [
  "/",
  "/offline",
  "/results",
  "/recommendations",
  "/check-in",
  "/pods",
  "/levers",
];

// ── Install: cache the app shell ────────────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)),
  );
  self.skipWaiting();
});

// ── Activate: delete stale caches ───────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

// ── Fetch ────────────────────────────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 1. API routes — always network-only. Never serve stale API data.
  if (url.pathname.startsWith("/api/")) {
    return; // let the browser handle it (network or error)
  }

  // 2. Navigation requests — network-first, fall back to /offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match("/offline").then(
          (cached) => cached ?? new Response("Offline", { status: 503 }),
        ),
      ),
    );
    return;
  }

  // 3. Same-origin static assets — cache-first.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then(
        (cached) => cached ?? fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        }),
      ),
    );
    return;
  }

  // 4. Cross-origin requests — pass through unchanged.
});
