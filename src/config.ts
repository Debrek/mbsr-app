/**
 * Zentrale Einstellungen. Die Platzhalter in eckigen Klammern hier ersetzen –
 * sie erscheinen überall in der App (Startseite, Sperrbildschirm, Kursinfo).
 */
export const config = {
  /** Name der Kursleiterin, z. B. „Maria Muster“ */
  leaderName: 'Regina Gassmann',
  /** Name des Kurses, z. B. „MBSR Frühjahr 2027“ – erscheint u. a. auf dem Sperrbildschirm */
  courseName: 'MBSR',
  /** Kleine Zeile über der Überschrift auf der Startseite */
  appEyebrow: 'MBSR · Achtsamkeitskurs',
  /** Name der App auf dem Home-Bildschirm (kurz halten, sonst wird er abgeschnitten) */
  appName: 'MBSR Lorch',

  /** Impressum und Datenschutzerklärung der Praxis-Homepage */
  impressumUrl: 'https://www.yoga-lorch.de/about/',
  homepagePrivacyUrl: 'https://www.yoga-lorch.de/j/privacy',

  /**
   * Supabase (Etappe 5). Beide Werte sind öffentlich und dürfen im Code stehen –
   * geschützt wird über den Kurs-Code und die Regeln in der Datenbank.
   * Leer = Demo-Modus mit Beispieldaten (ohne Kurs-Code).
   */
  supabaseUrl: 'https://sozcurpoquhojqpttskw.supabase.co',
  supabasePublishableKey: 'sb_publishable_uSoFtTMjaXGy3xFL3HH3Rw_WfT9oh-s',

  /**
   * Konto der Kursleitung (Etappe 6). Nur zum Anmelden – an diese Adresse wird nichts
   * verschickt. Angelegt im Supabase-Dashboard unter Authentication → Users.
   */
  adminEmail: 'kursleitung@mbsr-lorch.de',
  /** Größte erlaubte Audiodatei in MB (Supabase Free: 50 MB) */
  maxUploadMB: 50,
} as const;
