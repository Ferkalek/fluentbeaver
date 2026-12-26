const CACHE = 'fluentbeaver-shell-v1'; // Keep in sync with SHELL_CACHE_NAME in lib/constants.ts.
const LOCALES = ['uk', 'en', 'pl'];

const STATIC_SHELL = [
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

      // Precache static shell assets and each locale home page.
      await cache.addAll(STATIC_SHELL);

      const pages = LOCALES.map((locale) => `/${locale}`);
      const responses = await Promise.allSettled(
        pages.map(async (page) => {
          const response = await fetch(page);
          return { page, response };
        }),
      );

      for (const result of responses) {
        if (result.status !== 'fulfilled' || !result.value.response.ok) continue;

        const { page, response } = result.value;
        const html = await response.clone().text();

        await cache.put(page, response);

        const assets = [...html.matchAll(/(?:src|href)="([^"]*\/_next\/static\/[^"]+)"/g)].map(
          (match) => match[1],
        );

        await Promise.allSettled(
          assets.map(async (asset) => {
            const assetResponse = await fetch(asset);

            if (assetResponse.ok) {
              await cache.put(asset, assetResponse);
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
          // Visiting a deck or study page must not overwrite the home page.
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

          // For the root route, fall back to any cached locale home page.
          if (url.pathname === '/') {
            for (const page of LOCALES.map((locale) => `/${locale}`)) {
              const homePage = await cache.match(page);

              if (homePage) {
                return homePage;
              }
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
