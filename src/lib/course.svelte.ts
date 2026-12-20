/**
 * Zugang zum Kurs: Kurs-Code merken, Übungen laden, für offline zwischenspeichern.
 *
 * - Der Code kommt einmalig per Eingabe oder Link (?kurs=…) und bleibt auf dem Gerät.
 * - Die Übungen holt die Edge Function „catalog“ (prüft den Code auf dem Server).
 * - Die letzte Antwort wird lokal gespeichert: Die App startet sofort und auch offline.
 */
import { config } from '../config';
import { applyTheme } from './theme';
import { sampleCatalog } from './sample-data';
import type { Catalog } from './types';

const CODE_KEY = 'mbsr:code';
const CACHE_KEY = 'mbsr:catalog:v1';
/** Nach so langer Zeit im Hintergrund werden die Übungen neu geholt */
const REFRESH_AFTER_MS = 6 * 60 * 60 * 1000;
const TIMEOUT_MS = 12000;

export const demoMode = !config.supabaseUrl;

type Status = 'loading' | 'need-code' | 'ready' | 'error';

export const course = $state({
  status: 'loading' as Status,
  catalog: null as Catalog | null,
  /** Hinweis auf der Code-Seite, z. B. „Code stimmt nicht“ */
  codeMessage: '',
  fetchedAt: 0,
});

class InvalidCodeError extends Error {}

function storedCode(): string {
  try {
    return localStorage.getItem(CODE_KEY) ?? '';
  } catch {
    return '';
  }
}

function storeCode(code: string | null) {
  try {
    if (code) localStorage.setItem(CODE_KEY, code);
    else localStorage.removeItem(CODE_KEY);
  } catch {
    // privater Modus: Code gilt dann nur für diese Sitzung
  }
}

function readCache(): { catalog: Catalog; fetchedAt: number } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(catalog: Catalog, fetchedAt: number) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ catalog, fetchedAt }));
  } catch {
    // zu groß / voll – dann eben ohne Zwischenspeicher
  }
}

async function fetchCatalog(code: string): Promise<Catalog> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${config.supabaseUrl}/functions/v1/catalog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: config.supabasePublishableKey },
      body: JSON.stringify({ code }),
      signal: ctrl.signal,
      cache: 'no-store',
    });
    if (res.status === 401) throw new InvalidCodeError();
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { categories: data.categories, recordings: data.recordings, courseInfo: data.courseInfo, theme: data.theme };
  } finally {
    clearTimeout(timer);
  }
}

function setReady(catalog: Catalog, fetchedAt: number) {
  if (catalog.theme) applyTheme(catalog.theme);
  course.catalog = catalog;
  course.fetchedAt = fetchedAt;
  course.status = 'ready';
}

/** Neu holen. Bei fehlendem Netz bleibt der zwischengespeicherte Stand. */
async function refresh() {
  const code = storedCode();
  if (!code) {
    course.status = 'need-code';
    return;
  }
  try {
    const catalog = await fetchCatalog(code);
    const now = Date.now();
    writeCache(catalog, now);
    setReady(catalog, now);
  } catch (err) {
    if (err instanceof InvalidCodeError) {
      // Kursleitung hat den Code geändert
      storeCode(null);
      course.codeMessage = 'Der Kurs-Code hat sich geändert. Bitte gib den neuen Code ein.';
      course.status = 'need-code';
    } else if (course.status !== 'ready') {
      course.status = 'error';
    }
  }
}

export function startCourse() {
  if (demoMode) {
    setReady(sampleCatalog, Date.now());
    return;
  }

  // Link mit Code: https://…/?kurs=ABCD → übernehmen und aus der Adresse entfernen
  const url = new URL(location.href);
  const fromLink = url.searchParams.get('kurs');
  if (fromLink) {
    storeCode(fromLink.trim());
    url.searchParams.delete('kurs');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  const cached = readCache();
  if (cached && storedCode() && !fromLink) setReady(cached.catalog, cached.fetchedAt);
  refresh();

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && course.status === 'ready' && Date.now() - course.fetchedAt > REFRESH_AFTER_MS)
      refresh();
  });
}

/** Code von der Eingabeseite prüfen. true = passt, App ist bereit. */
export async function submitCode(code: string): Promise<boolean> {
  course.codeMessage = '';
  const trimmed = code.trim();
  if (trimmed.length < 4) {
    course.codeMessage = 'Bitte gib den ganzen Kurs-Code ein.';
    return false;
  }
  try {
    const catalog = await fetchCatalog(trimmed);
    storeCode(trimmed);
    const now = Date.now();
    writeCache(catalog, now);
    setReady(catalog, now);
    return true;
  } catch (err) {
    course.codeMessage =
      err instanceof InvalidCodeError
        ? 'Dieser Code stimmt leider nicht. Prüf ihn bitte noch einmal – Groß- und Kleinschreibung ist egal.'
        : 'Gerade gibt es keine Verbindung. Bitte prüf dein Internet und versuch es noch einmal.';
    return false;
  }
}

export function retry() {
  course.status = 'loading';
  refresh();
}

/**
 * Für die Kursleitung: aktuellen Code auf diesem Gerät übernehmen und die Übungen
 * neu laden – so funktioniert die Teilnehmer-Ansicht nach einer Code-Änderung sofort.
 */
export function adoptCode(code: string) {
  if (demoMode || !code || storedCode() === code) return;
  storeCode(code);
  course.codeMessage = '';
  refresh();
}

/** Nach Änderungen im Verwaltungsbereich die Teilnehmer-Ansicht auffrischen */
export function refreshCourse() {
  if (!demoMode && storedCode()) refresh();
}

/** Der auf diesem Gerät gespeicherte Kurs-Code (für die Installationshilfe) */
export function currentCode(): string {
  return demoMode ? '' : storedCode();
}
