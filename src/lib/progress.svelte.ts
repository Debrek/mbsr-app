/**
 * Hörfortschritt – nur lokal auf dem Gerät (localStorage), nichts geht an einen Server.
 * Pro Aufnahme die letzte Position in Sekunden + welche zuletzt gehört wurde.
 */

const KEY = 'mbsr:progress:v1';
const SAVE_EVERY_MS = 5000;

interface Stored {
  lastId: string | null;
  positions: Record<string, number>;
}

function read(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw) as Partial<Stored>;
      return { lastId: data.lastId ?? null, positions: data.positions ?? {} };
    }
  } catch {
    // Privater Modus oder kaputte Daten: einfach leer starten
  }
  return { lastId: null, positions: {} };
}

export const progress = $state<Stored>(read());

let lastWrite = 0;

function write() {
  lastWrite = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Speicher voll oder gesperrt – Fortschritt geht dann nur für diese Sitzung
  }
}

/** Position merken. Schreibt höchstens alle 5 s, außer `now` ist gesetzt. */
export function setPosition(id: string, sec: number, now = false) {
  progress.positions[id] = Math.max(0, Math.floor(sec));
  progress.lastId = id;
  if (now || Date.now() - lastWrite > SAVE_EVERY_MS) write();
}

/** Aufnahme zu Ende gehört: Position zurücksetzen, nicht mehr bei „Weiterhören“ zeigen */
export function markFinished(id: string) {
  progress.positions[id] = 0;
  if (progress.lastId === id) progress.lastId = null;
  write();
}

export function getPosition(id: string): number {
  return progress.positions[id] ?? 0;
}

export function flushProgress() {
  write();
}
