# MBSR Lorch – Übungs-App

Angeleitete Meditationen aus dem MBSR-Kurs zum Nachhören – auf iPhone und Android, auch offline.

- **App für Teilnehmende:** https://mbsr-lorch.de
- **Verwaltung für die Kursleitung:** https://mbsr-lorch.de/#/kursleitung
  (oder in der App: Kursinfo → ganz unten „Für die Kursleitung“)

---

## Kurzanleitung für die Kursleitung

**Anmelden:** Verwaltung öffnen und das Passwort eingeben. Die Anmeldung bleibt auf dem Gerät
gespeichert, bis du unten auf „Abmelden“ tippst.

**Neue Aufnahme**

1. „Audiodatei auswählen“ antippen (MP3 oder M4A, höchstens 50 MB).
2. Titel prüfen (wird aus dem Dateinamen vorgeschlagen), Kategorie wählen, auf Wunsch eine kurze
   Beschreibung eintragen.
3. „Für alle freigeben“. Während des Hochladens die Seite offen und den Bildschirm an lassen.
   Bricht die Verbindung ab: einfach dieselbe Datei noch einmal wählen – es geht dort weiter.

Ist eine Datei zu groß: als MP3 mit 64–96 kbit/s, Mono, speichern (z. B. mit Audacity).
Für gesprochene Anleitungen klingt das gut, und 45 Minuten sind dann etwa 20–30 MB groß.

**Aufnahmen verwalten**

- **Reihenfolge:** am Griff (⋮⋮) links festhalten und nach oben oder unten ziehen.
- **Sichtbar:** mit dem Schalter rechts ein- oder ausblenden. Ausgeblendete Aufnahmen sehen
  Teilnehmende nicht mehr, sie bleiben aber erhalten.
- **Bearbeiten, Anhören, Löschen:** auf den Titel tippen.
- **Kategorien:** anlegen, umbenennen (antippen), sortieren (ziehen). Löschen geht nur, wenn die
  Kategorie leer ist.
- **Kursinfo:** Text unten bearbeiten und speichern. Eine leere Zeile beginnt einen neuen Absatz.

**Teilnehmende einladen:** „Link teilen“ (z. B. per WhatsApp oder E-Mail) oder „QR-Code zeigen“ →
„Als Bild speichern“ für ein Handout. Der Link enthält den Kurs-Code; niemand muss ihn abtippen.

**Neuer Kurs:** „Code ändern“ → „Zufälligen Code vorschlagen“ → Speichern. Wer den alten Code hat,
wird beim nächsten Öffnen nach dem neuen gefragt. Danach den neuen Link teilen.

Änderungen sehen Teilnehmende beim nächsten Öffnen der App (spätestens nach ein paar Stunden).

---

## Was Teilnehmende wissen sollten

- Link öffnen oder QR-Code scannen – fertig. Keine Anmeldung, kein Konto.
- **Auf den Home-Bildschirm legen** (die App zeigt eine Anleitung):
  iPhone: Teilen → „Zum Home-Bildschirm“. Android: „App installieren“.
- **Offline speichern:** beim Download-Symbol neben einer Übung. Gespeicherte Übungen laufen ohne
  Internet, auch bei gesperrtem Bildschirm.

Ehrlich zu iPhones:

- Die vom Home-Bildschirm gestartete App hat ihren **eigenen Speicher**, getrennt von Safari.
  Sie fragt deshalb eventuell einmal nach dem Kurs-Code, und Übungen sollte man erst dort offline
  speichern. Die Anleitung in der App sagt das.
- Safari löscht Daten von Websites, die man **7 Tage nicht benutzt** hat – auf den
  Home-Bildschirm gelegte Apps sind davon ausgenommen. Darum der Hinweis zum Installieren.
- Hören bei gesperrtem Bildschirm und Steuern auf dem Sperrbildschirm funktioniert (auf einem
  echten iPhone getestet).

---

## Betrieb (technisch)

### Aufbau

| Teil | Wo | Wozu |
| --- | --- | --- |
| App (HTML/JS) | GitHub Pages, Repo `Debrek/mbsr-app` | wird bei jedem Push auf `main` gebaut und veröffentlicht (`.github/workflows/deploy.yml`) |
| Domain | INWX: `mbsr-lorch.de` | 4 A- + 4 AAAA-Einträge auf GitHub Pages, `www` als CNAME auf `debrek.github.io` |
| Daten + Audio | Supabase-Projekt `mbsr-lorch` (`sozcurpoquhojqpttskw`), Irland (EU) | Tabellen `categories`, `recordings`, `settings`, `admins`; privater Speicher `audio` |
| Kurs-Code-Prüfung | Edge Function `catalog` | prüft den Code, gibt Übungen mit 24 h gültigen Audio-Adressen aus |
| Lebenszeichen | `.github/workflows/keepalive.yml` | täglicher Aufruf, damit Supabase (Free) nicht pausiert |

Sicherheit: Teilnehmende haben keinen direkten Zugriff auf Tabellen oder Dateien – nur über die
Function mit gültigem Code. Ändern darf nur ein Konto, das in `public.admins` steht (Regeln in
`supabase/migrations/`). Neue Registrierungen sind im Supabase-Dashboard abgeschaltet.
Der Kurs-Code steht nur in der Datenbank, nie im (öffentlichen) Repository.

### Einstellungen

Namen, App-Name, Impressum- und Datenschutz-Links: `src/config.ts`. Danach committen und pushen.

### Passwort der Kursleitung vergessen

Das Konto heißt `kursleitung@mbsr-lorch.de` (an diese Adresse geht keine Post, darum gibt es keine
„Passwort vergessen“-Mail). Neues Passwort so setzen:

1. Supabase-Dashboard → Authentication → Users → Konto löschen.
2. „Add user“ → „Create new user“: gleiche E-Mail, neues Passwort, „Auto Confirm User“ an.
3. SQL Editor → ausführen:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'kursleitung@mbsr-lorch.de';
   ```

### Kosten und Grenzen (Supabase Free, Stand Dezember 2026 – auf supabase.com/pricing prüfen)

- **50 MB pro Datei**, **1 GB Speicher** insgesamt (≈ 30–40 lange Aufnahmen).
- **5 GB Download pro Monat.** Eine Stunde Audio mit 128 kbit/s sind ≈ 58 MB, mit 64 kbit/s ≈ 29 MB.
  Offline gespeicherte Übungen verbrauchen beim Hören nichts mehr.
  Reicht das nicht: Pro-Plan (25 $/Monat, 100 GB Speicher, 250 GB Download, große Dateien).
  Verbrauch: Dashboard → Organization → Usage.
- **Pausieren nach 7 Tagen ohne Aufruf** – verhindert der tägliche Keepalive. GitHub schaltet
  geplante Workflows nach **60 Tagen ohne Commit** ab: dann im Repo unter Actions → „Keepalive“ →
  „Enable workflow“. Pausiertes Projekt: im Supabase-Dashboard „Restore“.

### Vor dem Start

- [ ] Testaufnahmen „02 Body Scan“ und „08 Stopp-Methode“ in der Verwaltung löschen
      (antippen → „Aufnahme löschen …“ – die Datei wird mit gelöscht).
- [ ] Kursinfo-Text anpassen (Begrüßung, Kontakt).
- [ ] Datenschutz-Seite der App (`src/views/Privacy.svelte`) prüfen lassen, z. B. zusammen mit der
      Datenschutzerklärung der Praxis-Homepage.

### Entwicklung

```sh
npm install      # einmalig
npm run dev      # lokal starten: http://localhost:5173
npm run check    # Typprüfung
npm run build    # Produktionsbuild nach dist/
```

Ist `supabaseUrl` in `src/config.ts` leer, läuft die App im Demo-Modus mit Beispieldaten.
Auf dem Handy am einfachsten direkt über https://mbsr-lorch.de testen (nach dem Push ~1 Minute).

Datenbank-Änderungen nur als Migration (`npx supabase migration new <name>`), Function deployen:
`npx supabase functions deploy catalog --use-api --remote=sozcurpoquhojqpttskw`.
