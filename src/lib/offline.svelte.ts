/**
 * Offline speichern: Audiodateien auf Wunsch in den Cache des Geräts legen.
 * Abgespielt werden sie dann vom Service Worker (sw.ts) – auch ohne Internet.
 *
 * Nur lokal: welche Übungen gespeichert sind, weiß nur das Gerät selbst.
 */
import { AUDIO_CACHE, audioCacheKey } from './audio-cache';
import { showToast } from './toast.svelte';
import type { Recording } from './types';

const META_KEY = 'mbsr:offline:v1';

interface SavedMeta {
  key: string;
  bytes: number;
  savedAt: number;
}

interface Download {
  /** 0–100, oder -1 wenn die Größe unbekannt ist */
  percent: number;
}

function readMeta(): Record<string, SavedMeta> {
  try {
    return JSON.parse(localStorage.getItem(META_KEY) || '{}');
  } catch {
    return {};
  }
}

export const offline = $state({
  supported: typeof caches !== 'undefined' && 'serviceWorker' in navigator,
  saved: readMeta(),
  downloads: {} as Record<string, Download>,
  online: navigator.onLine,
  /** Vom Browser gemeldet: frei verfügbarer Speicher in Bytes (Schätzung) */
  free: null as number | null,
  persisted: false,
});

const controllers = new Map<string, AbortController>();

function writeMeta() {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(offline.saved));
  } catch {
    // Speicher voll – die Dateien selbst bleiben trotzdem im Cache
  }
}

export function savedBytes(): number {
  return Object.values(offline.saved).reduce((sum, m) => sum + m.bytes, 0);
}

async function refreshEstimate() {
  try {
    const e = await navigator.storage?.estimate?.();
    if (e?.quota != null && e.usage != null) offline.free = Math.max(0, e.quota - e.usage);
    offline.persisted = (await navigator.storage?.persisted?.()) ?? false;
  } catch {
    // nicht unterstützt
  }
}

/** Beim Start: Liste mit dem tatsächlichen Cache abgleichen (der Browser kann Dateien löschen) */
export async function initOffline() {
  window.addEventListener('online', () => (offline.online = true));
  window.addEventListener('offline', () => (offline.online = false));
  if (!offline.supported) return;
  try {
    const cache = await caches.open(AUDIO_CACHE);
    const keys = new Set((await cache.keys()).map((r) => r.url));
    let changed = false;
    for (const [id, meta] of Object.entries(offline.saved)) {
      if (!keys.has(meta.key)) {
        delete offline.saved[id];
        changed = true;
      }
    }
    // Dateien ohne Eintrag (z. B. abgebrochener Vorgang) aufräumen
    const known = new Set(Object.values(offline.saved).map((m) => m.key));
    for (const url of keys) if (!known.has(url)) await cache.delete(url);
    if (changed) writeMeta();
  } catch {
    // Cache nicht verfügbar (z. B. privater Modus)
  }
  await refreshEstimate();
}

export function isSaved(id: string): boolean {
  return id in offline.saved;
}

export async function save(rec: Recording) {
  if (!offline.supported) {
    showToast('Dein Browser kann leider keine Übungen speichern.');
    return;
  }
  if (!rec.audioUrl || offline.downloads[rec.id] || isSaved(rec.id)) return;
  if (!offline.online) {
    showToast('Zum Speichern brauchst du eine Internetverbindung.');
    return;
  }

  const url = new URL(rec.audioUrl, document.baseURI).href;
  const key = audioCacheKey(url);
  const ctrl = new AbortController();
  controllers.set(rec.id, ctrl);
  offline.downloads[rec.id] = { percent: 0 };

  // Den Browser bitten, gespeicherte Übungen nicht von selbst zu löschen
  navigator.storage?.persist?.().then((p) => (offline.persisted = p)).catch(() => {});

  try {
    const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    const total = Number(res.headers.get('content-length')) || 0;

    // Stückweise lesen, damit wir den Fortschritt zeigen können
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let loaded = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.byteLength;
      const percent = total ? Math.floor((loaded / total) * 100) : -1;
      const d = offline.downloads[rec.id];
      if (d && d.percent !== percent) d.percent = percent; // nur bei Änderung neu zeichnen
    }
    if (total && loaded !== total) throw new Error('unvollständig');

    // Als Ganzes ablegen (Blob) – funktioniert in allen Browsern, auch Safari
    const type = res.headers.get('content-type') || 'audio/mpeg';
    const blob = new Blob(chunks as BlobPart[], { type });
    const cache = await caches.open(AUDIO_CACHE);
    await cache.put(
      key,
      new Response(blob, { headers: { 'Content-Type': type, 'Content-Length': String(blob.size) } }),
    );

    offline.saved[rec.id] = { key, bytes: blob.size, savedAt: Date.now() };
    writeMeta();
    showToast(`„${rec.title}“ ist jetzt auf deinem Gerät gespeichert.`);
  } catch (err) {
    caches.open(AUDIO_CACHE).then((c) => c.delete(key)).catch(() => {});
    const name = (err as DOMException)?.name;
    if (name === 'AbortError') showToast('Speichern abgebrochen.');
    else if (name === 'QuotaExceededError')
      showToast('Auf deinem Gerät ist nicht genug Platz frei. Lösch ein paar gespeicherte Übungen und versuch es noch einmal.', 6000);
    else showToast('Das Speichern hat nicht geklappt. Bitte prüf deine Internetverbindung und versuch es noch einmal.', 6000);
  } finally {
    delete offline.downloads[rec.id];
    controllers.delete(rec.id);
    refreshEstimate();
  }
}

export function cancel(id: string) {
  controllers.get(id)?.abort();
}

export async function remove(rec: Recording) {
  const meta = offline.saved[rec.id];
  if (!meta) return;
  try {
    const cache = await caches.open(AUDIO_CACHE);
    await cache.delete(meta.key);
  } catch {
    // weiter, Eintrag trotzdem entfernen
  }
  delete offline.saved[rec.id];
  writeMeta();
  refreshEstimate();
  showToast(`„${rec.title}“ wurde von deinem Gerät entfernt.`);
}
