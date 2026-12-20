/// <reference lib="webworker" />
/**
 * Service Worker
 * - App-Hülle (HTML, JS, CSS, Schriften, Symbole) wird immer gespeichert → App startet offline.
 * - Audio: nur was die Person „offline gespeichert“ hat, kommt aus dem Cache – mit
 *   Teilstücken (Range), sonst kann iOS nicht spulen. Alles andere geht ans Netz.
 */
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { createPartialResponse } from 'workbox-range-requests';
import { AUDIO_CACHE, audioCacheKey, isAudioUrl } from './lib/audio-cache';

declare const self: ServiceWorkerGlobalScope;

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Alle Seitenaufrufe → index.html (Routing läuft über #/… in der App)
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));

registerRoute(
  ({ request, url }) => request.destination === 'audio' || isAudioUrl(url),
  async ({ request }) => {
    const cache = await caches.open(AUDIO_CACHE);
    const cached = await cache.match(audioCacheKey(request.url));
    if (!cached) return fetch(request);
    // Fragt der Player nach einem Teilstück, schneiden wir es aus der gespeicherten Datei
    return request.headers.has('range') ? createPartialResponse(request, cached) : cached;
  },
);

// Neue Version: erst übernehmen, wenn die App es sagt (nie mitten in einer Übung)
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
