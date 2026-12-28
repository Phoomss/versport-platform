/// <reference lib="webworker" />
import { NetworkOnly, Serwist, type PrecacheEntry } from 'serwist';

declare const self: ServiceWorkerGlobalScope & { __SW_MANIFEST: (PrecacheEntry | string)[] };

// Only static build artifacts and the anonymous offline page belong in Cache Storage.
// Never persist navigations, API responses, RSC payloads, OBS or certificate data.
const worker: Serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  clientsClaim: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      matcher: ({ request, url }) =>
        request.mode === 'navigate' &&
        url.origin === self.location.origin &&
        !url.pathname.startsWith('/api/'),
      handler: new NetworkOnly({
        plugins: [
          {
            handlerDidError: async () => worker.matchPrecache('/offline.html'),
          },
        ],
      }),
    },
  ],
});
worker.addEventListeners();

self.addEventListener('push', (event) => {
  let title = 'Versport';
  let body = 'มีข่าวสารการแข่งขันใหม่';
  try {
    const data = event.data?.json();
    if (typeof data?.title === 'string') title = data.title;
    if (typeof data?.body === 'string') body = data.body;
  } catch {
    // Unknown payloads use a generic notification.
  }
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/brand/app-icons/icon-192.png',
      lang: 'th',
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/'));
});
