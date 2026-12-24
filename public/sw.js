// Service Worker Shell-Only — Mutual Unidad 1° de Noviembre
// STRICT RULE: Never cache Supabase, database queries, edge functions, auth, or financial data.

const SW_VERSION = new URL(self.location.href).searchParams.get('v') || 'v2';
const CACHE_NAME = `mutual-1nov-shell-${SW_VERSION}`;
const SHELL_ASSETS = [
  '/offline.html',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(SHELL_ASSETS).catch((err) => {
          console.warn('[SW] Error pre-caching shell assets:', err);
        }),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 1. Bypass all non-GET requests immediately
  if (request.method !== 'GET') {
    return;
  }

  // 2. STRICT SECURITY: Never cache API, Supabase, Auth, private routes, or credentials
  if (
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/auth') ||
    url.pathname.startsWith('/ingresar') ||
    url.pathname.startsWith('/activar-acceso') ||
    url.pathname.startsWith('/cambiar-clave') ||
    url.pathname.startsWith('/mfa') ||
    url.pathname.startsWith('/panel') ||
    url.pathname.startsWith('/empresa') ||
    url.pathname.startsWith('/afiliado') ||
    url.pathname.startsWith('/comercio') ||
    url.pathname === '/sw.js' ||
    url.hostname.includes('supabase.co')
  ) {
    return;
  }

  // 3. Static immutable assets: cache-first with network fallback
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.jpg') ||
    url.pathname.endsWith('.woff2')
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(request).then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200) {
            return networkResponse;
          }
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache);
          });
          return networkResponse;
        });
      }),
    );
    return;
  }

  // 4. HTML navigations: network-first with offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/offline.html')),
    );
  }
});

// Messages from client: immediate activation and cache purge on logout
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
        .then(() => {
          if (event.ports && event.ports[0]) {
            event.ports[0].postMessage({ cleared: true });
          }
        }),
    );
  }
});
