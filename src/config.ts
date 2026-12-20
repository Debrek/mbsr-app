/**
 * Zentrale Einstellungen. Die Platzhalter in eckigen Klammern hier ersetzen –
 * sie erscheinen überall in der App (Startseite, Sperrbildschirm, Kursinfo).
 */
export const config = {
  /** Name der Kursleiterin, z. B. „Maria Muster“ */
  leaderName: '[Name der Kursleiterin]',
  /** Name des Kurses, z. B. „MBSR Frühjahr 2027“ – erscheint u. a. auf dem Sperrbildschirm */
  courseName: '[Kursname]',
  /** Kleine Zeile über der Überschrift auf der Startseite */
  appEyebrow: 'MBSR · Achtsamkeitskurs',
  /** Name der App auf dem Home-Bildschirm */
  appName: 'Achtsamkeit',
} as const;
