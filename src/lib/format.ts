/** 724 → „12:04“, 3725 → „1:02:05“ */
export function formatTime(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/** 2700 → „45 Min.“ */
export function formatMinutes(totalSec: number): string {
  return `${Math.max(1, Math.round(totalSec / 60))} Min.`;
}

/** Für Screenreader: 724 → „12 Minuten 4 Sekunden“ */
export function formatSpoken(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  const parts: string[] = [];
  if (m > 0) parts.push(`${m} ${m === 1 ? 'Minute' : 'Minuten'}`);
  if (sec > 0 || m === 0) parts.push(`${sec} ${sec === 1 ? 'Sekunde' : 'Sekunden'}`);
  return parts.join(' ');
}

/** Restzeit kurz: „noch 33 Min.“ bzw. „noch 40 Sek.“ */
export function formatRemaining(remainingSec: number): string {
  const s = Math.max(0, Math.round(remainingSec));
  return s >= 60 ? `noch ${Math.round(s / 60)} Min.` : `noch ${s} Sek.`;
}

const num = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

/** 21_600_618 → „21,6 MB“ */
export function formatBytes(bytes: number): string {
  if (bytes >= 1e9) return `${num.format(bytes / 1e9)} GB`;
  if (bytes >= 1e6) return `${num.format(bytes / 1e6)} MB`;
  return `${num.format(Math.max(1, Math.round(bytes / 1e3)))} KB`;
}
