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
  { id: 'salbei', name: 'Salbei', note: 'Grün auf Creme, sanfte Karten – das Original', bar: '#4A6349' },
  { id: 'papier', name: 'Papier', note: 'Wie eine Buchseite: feine Linien, keine Kästen', bar: '#F7F3EC' },
  { id: 'sonnenaufgang', name: 'Sonnenaufgang', note: 'Warmer Verlauf, Glas und runde Formen', bar: '#FDE7D3' },
  { id: 'kiesel', name: 'Kiesel', note: 'Warmer Stein, alles sanft geformt', bar: '#EBE3D9' },
  { id: 'abendlicht', name: 'Abendlicht', note: 'Dunkel, feine Umrisse, Kerzenschein', bar: '#211B17' },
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
