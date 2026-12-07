/**
 * Serwist Service Worker Entry (SRS-IF-UI-01 / SRS-IF-COM-03)
 * Replaces deprecated next-pwa. Handles asset caching, offline shell, and Web Push events.
 */
/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// TODO (Phase 1): Wire Serwist precaching & runtime strategies + push notification handler
export {};
