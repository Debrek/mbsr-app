/**
 * Daten und Aktionen des Verwaltungsbereichs.
 * Alles läuft mit dem Konto der Kursleitung – die Datenbank-Regeln (RLS) erlauben
 * Änderungen nur, wenn dieses Konto in public.admins eingetragen ist.
 */
import * as tus from 'tus-js-client';
import { config } from '../config';
import { showToast } from '../lib/toast.svelte';
import { adoptCode, course, refreshCourse } from '../lib/course.svelte';
import { applyTheme, currentTheme } from '../lib/theme';
import { AUDIO_BUCKET, storageUploadUrl, supabase } from './supabase';

export interface AdminCategory {
  id: string;
  name: string;
  sort: number;
}

export interface AdminRecording {
  id: string;
  title: string;
  category_id: string | null;
  description: string | null;
  duration_sec: number;
  size_bytes: number | null;
  storage_path: string;
  sort: number;
  visible: boolean;
}

export interface AdminSettings {
  course_code: string;
  course_info: string;
  theme: string;
}

type Phase = 'checking' | 'login' | 'not-admin' | 'ready' | 'error';

export const admin = $state({
  phase: 'checking' as Phase,
  categories: [] as AdminCategory[],
  recordings: [] as AdminRecording[],
  settings: null as AdminSettings | null,
});

// ---------- Fehlermeldungen in verständlichem Deutsch ----------

const MSG_OFFLINE = 'Keine Verbindung zum Server. Bitte prüf dein Internet und versuch es noch einmal.';
const MSG_FAILED = 'Das hat leider nicht geklappt. Bitte versuch es noch einmal.';

function isNetworkError(err: unknown): boolean {
  const text = String((err as { message?: string })?.message ?? err);
  return !navigator.onLine || /failed to fetch|networkerror|load failed|network request failed/i.test(text);
}

function isAuthError(err: unknown): boolean {
  const e = err as { code?: string; status?: number; message?: string };
  return e?.code === 'PGRST301' || e?.code === 'PGRST303' || e?.status === 401 || /jwt/i.test(e?.message ?? '');
}

function friendly(err: unknown): string {
  if (isNetworkError(err)) return MSG_OFFLINE;
  if (isAuthError(err)) return 'Du wurdest abgemeldet. Bitte melde dich neu an.';
  return MSG_FAILED;
}

/** Aktion ausführen; bei Fehler Hinweis zeigen. Gibt false zurück, wenn es nicht geklappt hat. */
async function attempt(fn: () => Promise<void>, rollback?: () => void): Promise<boolean> {
  try {
    await fn();
    return true;
  } catch (err) {
    console.error(err);
    rollback?.();
    showToast(friendly(err), 5000);
    if (isAuthError(err)) admin.phase = 'login';
    return false;
  }
}

/** supabase-js liefert Fehler als Rückgabewert – hier in eine Ausnahme verwandeln */
function check<T>(res: { data: T; error: unknown }): T {
  if (res.error) throw res.error;
  return res.data;
}

// ---------- Anmeldung ----------

export async function initAdmin() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    admin.phase = 'login';
    return;
  }
  await verifyAndLoad(data.session.user.id);
}

/** null = angemeldet, sonst Fehlermeldung */
export async function signIn(password: string): Promise<string | null> {
  if (!password) return 'Bitte gib dein Passwort ein.';
  const { data, error } = await supabase.auth.signInWithPassword({ email: config.adminEmail, password });
  if (error || !data.session) {
    if (isNetworkError(error)) return MSG_OFFLINE;
    if (error?.status === 429) return 'Zu viele Versuche. Bitte warte ein paar Minuten und versuch es dann noch einmal.';
    if (error?.code === 'invalid_credentials' || error?.status === 400) return 'Das Passwort stimmt nicht. Bitte versuch es noch einmal.';
    return MSG_FAILED;
  }
  await verifyAndLoad(data.session.user.id);
  return null;
}

export async function signOut() {
  await supabase.auth.signOut().catch(() => {});
  admin.categories = [];
  admin.recordings = [];
  admin.settings = null;
  admin.phase = 'login';
}

async function verifyAndLoad(userId: string) {
  try {
    const row = check(await supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle());
    if (!row) {
      admin.phase = 'not-admin';
      return;
    }
    await loadAll();
    admin.phase = 'ready';
  } catch (err) {
    console.error(err);
    if (isAuthError(err)) {
      await supabase.auth.signOut().catch(() => {});
      admin.phase = 'login';
    } else {
      admin.phase = 'error';
    }
  }
}

export async function loadAll() {
  const [cats, recs, settings] = await Promise.all([
    supabase.from('categories').select('id, name, sort').order('sort'),
    supabase
      .from('recordings')
      .select('id, title, category_id, description, duration_sec, size_bytes, storage_path, sort, visible')
      .order('sort'),
    supabase.from('settings').select('course_code, course_info, theme').eq('id', 1).single(),
  ]);
  admin.categories = check(cats) as AdminCategory[];
  admin.recordings = check(recs) as AdminRecording[];
  admin.settings = check(settings) as AdminSettings;
  applyTheme(admin.settings.theme);
  // Auf dem Gerät der Kursleitung funktioniert die Teilnehmer-Ansicht dann ohne Code-Eingabe
  adoptCode(admin.settings.course_code);
}

export async function reload() {
  admin.phase = 'checking';
  await initAdmin();
}

// ---------- Hilfen ----------

/** Aufnahmen einer Kategorie in Reihenfolge */
export function recordingsIn(categoryId: string | null): AdminRecording[] {
  return admin.recordings.filter((r) => r.category_id === categoryId).sort((a, b) => a.sort - b.sort);
}

function nextSort(items: { sort: number }[]): number {
  return items.reduce((max, i) => Math.max(max, i.sort), 0) + 1;
}

/** Nach Änderungen: Teilnehmer-Ansicht auf diesem Gerät auffrischen */
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
function changed() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(refreshCourse, 1500);
}

// ---------- Aufnahmen ----------

export async function setVisible(rec: AdminRecording, visible: boolean): Promise<boolean> {
  const before = rec.visible;
  rec.visible = visible;
  const ok = await attempt(
    async () => void check(await supabase.from('recordings').update({ visible }).eq('id', rec.id)),
    () => (rec.visible = before),
  );
  if (ok) changed();
  return ok;
}

export async function updateRecording(
  rec: AdminRecording,
  patch: Pick<AdminRecording, 'title' | 'category_id' | 'description' | 'duration_sec'>,
): Promise<boolean> {
  const moved = patch.category_id !== rec.category_id;
  const full = { ...patch, ...(moved ? { sort: nextSort(recordingsIn(patch.category_id)) } : {}) };
  const ok = await attempt(async () => {
    check(await supabase.from('recordings').update(full).eq('id', rec.id));
    Object.assign(rec, full);
  });
  if (ok) changed();
  return ok;
}

export async function deleteRecording(rec: AdminRecording): Promise<boolean> {
  const ok = await attempt(async () => {
    check(await supabase.from('recordings').delete().eq('id', rec.id));
    admin.recordings = admin.recordings.filter((r) => r.id !== rec.id);
  });
  if (ok) {
    // Datei danach entfernen – klappt das nicht, bleibt nur eine unsichtbare Datei übrig
    supabase.storage.from(AUDIO_BUCKET).remove([rec.storage_path]).catch(console.error);
    changed();
  }
  return ok;
}

/** Neue Reihenfolge speichern (ids in gewünschter Folge) */
async function saveOrder(table: 'recordings' | 'categories', items: { id: string; sort: number }[], ids: string[]) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const before = items.map((i) => ({ item: i, sort: i.sort }));
  const updates: { id: string; sort: number }[] = [];
  ids.forEach((id, index) => {
    const item = byId.get(id);
    if (item && item.sort !== index + 1) {
      item.sort = index + 1;
      updates.push({ id, sort: index + 1 });
    }
  });
  if (!updates.length) return true;
  const ok = await attempt(
    async () => {
      const results = await Promise.all(updates.map((u) => supabase.from(table).update({ sort: u.sort }).eq('id', u.id)));
      results.forEach(check);
    },
    () => before.forEach(({ item, sort }) => (item.sort = sort)),
  );
  if (ok) changed();
  return ok;
}

export function reorderRecordings(categoryId: string | null, ids: string[]) {
  return saveOrder('recordings', recordingsIn(categoryId), ids);
}

export async function previewUrl(rec: AdminRecording): Promise<string | null> {
  const { data } = await supabase.storage.from(AUDIO_BUCKET).createSignedUrl(rec.storage_path, 60 * 60);
  return data?.signedUrl ?? null;
}

// ---------- Hochladen ----------

const TYPE_BY_EXT: Record<string, string> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  mp4: 'audio/mp4',
  aac: 'audio/aac',
};

/** Dateiendung + Inhaltstyp, oder null wenn kein MP3/M4A */
export function audioType(file: File): { ext: string; type: string } | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (TYPE_BY_EXT[ext]) return { ext, type: TYPE_BY_EXT[ext] };
  if (/^audio\/(mpeg|mp3)$/.test(file.type)) return { ext: 'mp3', type: 'audio/mpeg' };
  if (/^audio\/(mp4|x-m4a|m4a|aac)$/.test(file.type)) return { ext: 'm4a', type: 'audio/mp4' };
  return null;
}

export interface UploadInput {
  file: File;
  title: string;
  categoryId: string;
  description: string | null;
  durationSec: number;
  onProgress: (fraction: number) => void;
}

export interface UploadHandle {
  /** true = fertig und gespeichert, false = abgebrochen oder Fehler (Hinweis wurde gezeigt) */
  done: Promise<boolean>;
  cancel: () => void;
}

function uploadErrorMessage(err: unknown): string {
  const status = (err as tus.DetailedError)?.originalResponse?.getStatus?.() ?? 0;
  const body = (err as tus.DetailedError)?.originalResponse?.getBody?.() ?? '';
  if (status === 413 || /maximum size|too large/i.test(body))
    return `Die Datei ist zu groß. Erlaubt sind bis zu ${config.maxUploadMB} MB.`;
  if (/mime|content type/i.test(body)) return 'Diese Datei wird nicht unterstützt. Bitte wähle eine MP3- oder M4A-Datei.';
  if (status === 401 || status === 403) return 'Du wurdest abgemeldet. Bitte melde dich neu an.';
  if (status === 0 || isNetworkError(err))
    return 'Die Verbindung ist abgebrochen. Wähle die Datei einfach noch einmal – das Hochladen geht dann dort weiter, wo es aufgehört hat.';
  return MSG_FAILED;
}

export function startUpload(input: UploadInput): UploadHandle {
  const kind = audioType(input.file)!;
  let cancelled = false;
  let upload: tus.Upload | undefined;
  const metadata = {
    bucketName: AUDIO_BUCKET,
    objectName: `${crypto.randomUUID()}.${kind.ext}`,
    contentType: kind.type,
    cacheControl: '3600',
  };

  const sent = new Promise<void>((resolve, reject) => {
    upload = new tus.Upload(input.file, {
      endpoint: storageUploadUrl,
      retryDelays: [0, 2000, 5000, 10000, 20000],
      headers: { apikey: config.supabasePublishableKey, 'x-upsert': 'false' },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      chunkSize: 6 * 1024 * 1024, // von Supabase so vorgegeben
      metadata,
      // Bei langen Uploads läuft die Anmeldung ab – vor jedem Stück frisch holen
      onBeforeRequest: async (req) => {
        const { data } = await supabase.auth.getSession();
        if (data.session) req.setHeader('authorization', `Bearer ${data.session.access_token}`);
      },
      onProgress: (bytes, total) => input.onProgress(total ? bytes / total : 0),
      onError: reject,
      onSuccess: () => resolve(),
    });
    const u = upload;
    // Gleiche Datei schon einmal angefangen? Dann dort weitermachen.
    u.findPreviousUploads()
      .then((previous) => {
        const prev = previous.find((p) => p.metadata?.bucketName === AUDIO_BUCKET && p.metadata?.objectName);
        if (prev) {
          metadata.objectName = prev.metadata.objectName;
          u.resumeFromPreviousUpload(prev);
        }
        if (!cancelled) u.start();
      })
      .catch(() => !cancelled && u.start());
  });

  const done = (async () => {
    try {
      await sent;
    } catch (err) {
      if (!cancelled) {
        console.error(err);
        showToast(uploadErrorMessage(err), 7000);
      }
      return false;
    }
    if (cancelled) return false;

    const row = {
      title: input.title,
      category_id: input.categoryId,
      description: input.description,
      duration_sec: Math.max(0, Math.round(input.durationSec)),
      size_bytes: input.file.size,
      storage_path: metadata.objectName,
      sort: nextSort(recordingsIn(input.categoryId)),
      visible: true,
    };
    const ok = await attempt(async () => {
      const inserted = check(
        await supabase
          .from('recordings')
          .insert(row)
          .select('id, title, category_id, description, duration_sec, size_bytes, storage_path, sort, visible')
          .single(),
      ) as AdminRecording;
      admin.recordings.push(inserted);
    });
    if (!ok) {
      // Ohne Eintrag ist die Datei nutzlos – wieder entfernen
      supabase.storage.from(AUDIO_BUCKET).remove([metadata.objectName]).catch(console.error);
      return false;
    }
    changed();
    return true;
  })();

  return {
    done,
    cancel: () => {
      cancelled = true;
      upload?.abort(true).catch(() => {});
    },
  };
}

// ---------- Kategorien ----------

export async function addCategory(name: string): Promise<boolean> {
  const ok = await attempt(async () => {
    const row = check(
      await supabase.from('categories').insert({ name, sort: nextSort(admin.categories) }).select('id, name, sort').single(),
    ) as AdminCategory;
    admin.categories.push(row);
  });
  if (ok) changed();
  return ok;
}

export async function renameCategory(cat: AdminCategory, name: string): Promise<boolean> {
  const ok = await attempt(async () => {
    check(await supabase.from('categories').update({ name }).eq('id', cat.id));
    cat.name = name;
  });
  if (ok) changed();
  return ok;
}

export async function deleteCategory(cat: AdminCategory): Promise<boolean> {
  if (recordingsIn(cat.id).length) return false;
  const ok = await attempt(async () => {
    check(await supabase.from('categories').delete().eq('id', cat.id));
    admin.categories = admin.categories.filter((c) => c.id !== cat.id);
  });
  if (ok) changed();
  return ok;
}

export function reorderCategories(ids: string[]) {
  return saveOrder('categories', admin.categories, ids).then((ok) => {
    admin.categories.sort((a, b) => a.sort - b.sort);
    return ok;
  });
}

// ---------- Kurs-Code und Kursinfo ----------

/** „kurs 3fa-21b“ → „KURS-3FA-21B“ (Leerzeichen raus, groß) */
export function cleanCode(raw: string): string {
  return raw.normalize('NFKC').toUpperCase().replace(/\s+/g, '');
}

export function codeProblem(code: string): string | null {
  if (!/^[A-Z0-9-]+$/.test(code)) return 'Bitte nur Buchstaben (ohne Umlaute), Ziffern und Bindestriche verwenden.';
  const core = code.replace(/-/g, '');
  if (core.length < 6) return 'Der Code sollte mindestens 6 Zeichen haben (ohne Bindestriche).';
  if (code.length > 40) return 'Der Code ist zu lang (höchstens 40 Zeichen).';
  return null;
}

/** Zufälliger Code ohne leicht verwechselbare Zeichen (0/O, 1/I) */
export function randomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return 'KURS-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export async function saveCourseCode(code: string): Promise<boolean> {
  const ok = await attempt(async () => {
    check(await supabase.from('settings').update({ course_code: code, updated_at: new Date().toISOString() }).eq('id', 1));
    admin.settings!.course_code = code;
  });
  if (ok) adoptCode(code);
  return ok;
}

/** Einstellung speichern. Prüft, dass wirklich gespeichert wurde (sonst: nicht als Kursleitung angemeldet). */
async function saveSetting(patch: Partial<AdminSettings>) {
  const rows = check(
    await supabase
      .from('settings')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', 1)
      .select('id'),
  ) as unknown[];
  if (!rows.length) throw Object.assign(new Error('not admin'), { status: 401 });
  if (admin.settings) Object.assign(admin.settings, patch);
}

/** Kursinfo speichern – auch direkt von der Kursinfo-Seite aus (ohne geladenen Verwaltungsbereich) */
export async function saveCourseInfo(text: string): Promise<boolean> {
  const ok = await attempt(() => saveSetting({ course_info: text }));
  if (ok) {
    if (course.catalog) course.catalog.courseInfo = text; // sofort sichtbar
    changed();
  }
  return ok;
}

/** Design wählen: sofort zeigen, dann für alle speichern */
export async function saveTheme(id: string): Promise<boolean> {
  const before = admin.settings?.theme ?? currentTheme();
  applyTheme(id);
  const ok = await attempt(() => saveSetting({ theme: id }), () => applyTheme(before));
  if (ok) {
    if (course.catalog) course.catalog.theme = id;
    changed();
  }
  return ok;
}

export function shareLink(code: string): string {
  return `${location.origin}/?kurs=${encodeURIComponent(code)}`;
}
