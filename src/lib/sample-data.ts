import { config } from '../config';
import type { Catalog } from './types';

/**
 * Beispieldaten für die Entwicklung (Etappen 2–4).
 * Ab Etappe 5 kommen die Daten aus Supabase.
 * Nur „02 Body Scan“ (45 Min.) und „08 Stopp-Methode“ (3 Min.) haben
 * Test-Audio (public/audio/): leises Rauschen mit einem Ton zu jeder vollen Minute.
 */
export const sampleCatalog: Catalog = {
  categories: [
    { id: 'body-scan', name: 'Body Scan', sort: 1 },
    { id: 'atem', name: 'Atem & Sitzen', sort: 2 },
    { id: 'yoga', name: 'Achtsames Yoga', sort: 3 },
    { id: 'alltag', name: 'Für den Alltag', sort: 4 },
  ],
  recordings: [
    { id: 'r01', title: '01 Einleitung Body Scan', categoryId: 'body-scan', durationSec: 500, sort: 1, visible: true },
    { id: 'r02', title: '02 Body Scan', categoryId: 'body-scan', durationSec: 2700, sort: 2, visible: true, audioUrl: 'audio/test-45min.mp3' },
    { id: 'r03', title: '03 Atemmeditation', categoryId: 'atem', durationSec: 1210, sort: 3, visible: true },
    { id: 'r04', title: '04 Yoga Einleitung', categoryId: 'yoga', durationSec: 380, sort: 4, visible: true },
    { id: 'r05', title: '05 Yoga im Liegen', categoryId: 'yoga', durationSec: 2530, sort: 5, visible: true },
    { id: 'r06', title: '06 Yoga im Stehen', categoryId: 'yoga', durationSec: 2290, sort: 6, visible: true },
    { id: 'r07', title: '07 Sitzmeditation', categoryId: 'atem', durationSec: 1815, sort: 7, visible: true },
    { id: 'r08', title: '08 Stopp-Methode', categoryId: 'alltag', durationSec: 185, sort: 8, visible: true, audioUrl: 'audio/test-3min.mp3' },
    { id: 'r09', title: '09 Mitgefühlsmeditation', categoryId: 'alltag', durationSec: 1500, sort: 9, visible: true },
  ],
  courseInfo: `Schön, dass du dabei bist!

Hier findest du alle Übungen aus unserem Kurs zum Nachhören. Nimm dir Zeit, such dir einen ruhigen Ort und sei freundlich mit dir – es gibt kein Richtig oder Falsch.

Bei Fragen erreichst du mich gern per E-Mail oder in der nächsten Kursstunde.

Herzlich,
${config.leaderName}`,
};

/** Beispiel: welche Aufnahmen als „offline gespeichert“ gelten (echt ab Etappe 4) */
export const sampleOfflineIds = new Set(['r01', 'r02']);
