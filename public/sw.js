const CACHE = 'fluentbeaver-shell-v1'; // Keep in sync with SHELL_CACHE_NAME in lib/constants.ts.

const SHELL = [
  '/',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);

      // Precache the application shell.
      await cache.addAll(SHELL);

      // Fetch the home page and discover its Next.js static assets.
      const response = await fetch('/');

      if (response.ok) {
        const html = await response.clone().text();

        await cache.put('/', response);

        const assets = [...html.matchAll(/(?:src|href)="([^"]*\/_next\/static\/[^"]+)"/g)].map(
          (match) => match[1],
        );

        await Promise.allSettled(
          assets.map(async (asset) => {
            const result = await fetch(asset);

            if (result.ok) {
              await cache.put(asset, result);
            }
          }),
        );
      }
    })(),
  );

});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));

      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  // Handle full-page navigation requests.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          // Cache each page under its own URL.
          // Visiting a deck or study page must not overwrite '/'.
          if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
            const cache = await caches.open(CACHE);
            await cache.put(request, response.clone());
          }

          return response;
        } catch {
          const cache = await caches.open(CACHE);

          // First try the exact page requested.
          const cachedPage = await cache.match(request);

          if (cachedPage) {
            return cachedPage;
          }

          // Only use the home page as a fallback for the home route.
          if (url.pathname === '/') {
            const homePage = await cache.match('/');

            if (homePage) {
              return homePage;
            }
          }

          return new Response('This page is not available offline. Open it while online first.', {
            status: 503,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
            },
          });
        }
      })(),
    );

    return;
  }

  // Handle static Next.js assets.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);

      if (cached) {
        return cached;
      }

      const response = await fetch(request);

      if (response.ok && url.pathname.startsWith('/_next/static/')) {
        await cache.put(request, response.clone());
      }

      return response;
    })(),
  );
});
