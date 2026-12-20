/**
 * Erkennt ohne Netz und ohne Supabase-Code, ob auf diesem Gerät die Kursleitung angemeldet ist –
 * dann zeigt die Kursinfo-Seite „Text bearbeiten“. Teilnehmende haben diesen Eintrag nie.
 * (Ob das Konto wirklich Kursleitung ist, prüft beim Speichern der Server.)
 */
export const ADMIN_AUTH_KEY = 'mbsr-admin-auth';

export function leaderSignedIn(): boolean {
  try {
    return !!localStorage.getItem(ADMIN_AUTH_KEY);
  } catch {
    return false;
  }
}
