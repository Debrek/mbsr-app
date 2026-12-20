/**
 * Designs der App. Die Farben stehen in styles/themes.css, hier nur Namen und Statusleisten-Farbe.
 * Die Kursleitung wählt das Design; es kommt mit den Übungen vom Server und wird auf dem Gerät
 * gemerkt, damit die App beim nächsten Start sofort richtig aussieht (siehe index.html).
 */
export interface Theme {
  id: string;
  name: string;
  note: string;
  /** Farbe der Browser-/Statusleiste */
  bar: string;
}

export const THEMES: Theme[] = [
  { id: 'salbei', name: 'Salbei', note: 'Ruhiges Grün auf Creme – das Original', bar: '#4A6349' },
  { id: 'terrakotta', name: 'Terrakotta', note: 'Warme Tonerde, weiche Formen', bar: '#9A4C33' },
  { id: 'honig', name: 'Honig', note: 'Goldenes Ocker auf hellem Sand', bar: '#835812' },
  { id: 'rosenholz', name: 'Rosenholz', note: 'Gedämpftes Rosé, sanft und leicht', bar: '#8B4857' },
  { id: 'leinen', name: 'Leinen', note: 'Zurückhaltendes Taupe, sehr schlicht', bar: '#6B5A4B' },
  { id: 'abendlicht', name: 'Abendlicht', note: 'Dunkel und warm – angenehm am Abend', bar: '#241D19' },
];

export const DEFAULT_THEME = 'salbei';
const KEY = 'mbsr:theme';

export function isTheme(id: unknown): id is string {
  return typeof id === 'string' && THEMES.some((t) => t.id === id);
}

/** Design anzeigen (und auf dem Gerät merken) */
export function applyTheme(id: string | undefined | null, remember = true) {
  const theme = THEMES.find((t) => t.id === id) ?? THEMES[0];
  const root = document.documentElement;
  if (theme.id === DEFAULT_THEME) delete root.dataset.theme;
  else root.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.bar);
  if (!remember) return;
  try {
    localStorage.setItem(KEY, theme.id);
  } catch {
    // privater Modus – dann eben nur für diese Sitzung
  }
}

export function currentTheme(): string {
  return document.documentElement.dataset.theme ?? DEFAULT_THEME;
}
