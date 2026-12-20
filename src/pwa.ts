/**
 * Service Worker anmelden + Updates sanft einspielen.
 * Eine neue Version wird nie mitten in einer Übung geladen, sondern erst,
 * wenn die App im Hintergrund ist und nichts abspielt.
 */
import { registerSW } from 'virtual:pwa-register';
import { player } from './lib/player.svelte';

export function setupPwa() {
  if (!('serviceWorker' in navigator)) return;
  let updateReady = false;

  const updateSW = registerSW({
    onNeedRefresh() {
      updateReady = true;
      maybeUpdate();
    },
    onRegisteredSW(_url, reg) {
      // Stündlich nach einer neuen Version schauen (die App bleibt oft lange offen)
      if (reg) setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
    },
  });

  function maybeUpdate() {
    if (updateReady && document.visibilityState === 'hidden' && !player.playing && !player.loading) {
      updateReady = false;
      updateSW(true);
    }
  }
  document.addEventListener('visibilitychange', maybeUpdate);
}
