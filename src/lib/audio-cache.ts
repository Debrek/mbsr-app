/**
 * Gemeinsam genutzt von App und Service Worker (kein DOM verwenden!).
 * Gespeicherte Aufnahmen liegen in einem eigenen Cache, unabhängig von Updates der App.
 */
export const AUDIO_CACHE = 'mbsr-audio-v1';

/**
 * Schlüssel im Cache: Adresse ohne Anhang (?token=…). Signierte Adressen
 * ändern sich (Etappe 5), die gespeicherte Datei soll trotzdem gefunden werden.
 */
export function audioCacheKey(url: string | URL): string {
  const u = new URL(url, globalThis.location.href);
  return u.origin + u.pathname;
}

/** Ist das eine Audio-Anfrage? (Dateiendung oder Supabase-Speicher) */
export function isAudioUrl(url: URL): boolean {
  return /\.(mp3|m4a|aac|mp4|wav|ogg)$/i.test(url.pathname) || url.pathname.includes('/storage/v1/object/');
}
