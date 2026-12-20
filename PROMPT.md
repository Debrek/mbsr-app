# Auftrag: MBSR-Meditations-App als PWA

## Worum es geht

Meine Mutter gibt MBSR-Kurse (Achtsamkeitskurse). Sie will ihren Kursteilnehmenden ihre angeleiteten Meditationen als Audioaufnahmen zur Verfügung stellen. Bisher nutzt sie eine einfache Android-App, die schlecht aussieht und auf iPhones nicht läuft.

Baue eine **Progressive Web App (PWA)**, die auf iPhone und Android läuft, über einen Link oder QR-Code verteilt wird und sich auf den Home-Bildschirm legen lässt. Es gibt zwei Bereiche:

1. **Teilnehmende**: Aufnahmen ansehen, abspielen und offline speichern
2. **Kursleitung** (meine Mutter): Aufnahmen hochladen, sortieren, ein- und ausblenden

Meine Mutter ist keine Technikerin. Der Upload-Bereich muss am Handy und am Computer ohne Erklärung funktionieren.

## Design

Im Ordner `design-referenz/` liegen drei HTML-Entwürfe, die wir uns ausgesucht haben. **Übernimm dieses Design möglichst genau.**

- `01-uebungsliste.html`: Startseite mit Übungsliste
- `02-player.html`: Player-Ansicht
- `03-kursleitung-upload.html`: Upload und Verwaltung für die Kursleitung

Design-Werte (als CSS-Variablen anlegen):

| Zweck | Wert |
|---|---|
| Hintergrund | `#F6F1E7` |
| Karten / Flächen | `#FFFDF8` |
| Akzent (Buttons, Links, Fortschritt) | `#4A6349` |
| Akzent hell (Icon-Kreise, Hinweisflächen) | `#E4EADF` |
| Text | `#2B2B26` |
| Text gedämpft | `#6B675D` |
| Linien | `#E6DFD0` / `#D9D1BF` |
| Überschriften | Fraunces (Serifenschrift), 600 |
| Fließtext | Inter, 400/500/600 |
| Ecken | Karten 16–22 px, Eingabefelder 12 px |

Die Schriften sollen selbst gehostet werden (keine Google-Fonts-Anfragen beim Start), damit die App offline funktioniert und keine Daten an Google gehen.

Regeln: Touch-Flächen mindestens 44 px, Textkontrast mindestens 4,5:1, echte `<button>`/`<a>`-Elemente, `aria-label` für Buttons, die nur ein Icon zeigen. Der „Atmen“-Kreis im Player pulsiert langsam, außer bei `prefers-reduced-motion`.

## Funktionen für Teilnehmende

- **Übungsliste** gruppiert nach Kategorien (zum Start: Body Scan, Atem & Sitzen, Achtsames Yoga, Für den Alltag). Reihenfolge und Kategorien legt die Kursleitung fest.
- **„Weiterhören“-Karte** oben: die zuletzt gehörte Aufnahme mit Fortschritt. Die Position wird lokal pro Aufnahme gespeichert.
- **Player**: Play/Pause, 15 s zurück/vor, Fortschrittsbalken zum Ziehen, verstrichene und verbleibende Zeit.
- **Wiedergabe bei gesperrtem Bildschirm** und **Steuerung auf dem Sperrbildschirm** über die Media Session API (Titel, Kursname, Play/Pause, Spulen). **Das ist die wichtigste Anforderung**, denn ein Body Scan dauert oft 30–45 Minuten und das Handy liegt dabei weg.
- **Offline speichern** pro Aufnahme (Download-Icon → Häkchen „Offline gespeichert“) über einen Service Worker und die Cache API. Zeige im Tab „Offline“ die gespeicherten Aufnahmen mit der Möglichkeit, sie wieder zu löschen. Fordere dauerhaften Speicher an (`navigator.storage.persist()`) und zeige an, wie viel Platz belegt ist.
- **Kursinfo**-Seite: kurzer Text der Kursleitung (Begrüßung, Kontakt), von ihr bearbeitbar.
- **Zugang**: Teilnehmende geben einmalig einen **Kurs-Code** ein (oder öffnen einen Link, der den Code enthält). Ohne Code sind keine Aufnahmen abrufbar. Es gibt keine Konten und keine E-Mail-Adressen, also so wenig personenbezogene Daten wie möglich.
- **Installationshilfe**: Beim ersten Öffnen im Browser einen freundlichen Hinweis zeigen, wie man die App zum Home-Bildschirm hinzufügt, getrennt für iPhone (Safari → Teilen → „Zum Home-Bildschirm“) und Android.

## Funktionen für die Kursleitung

- Login mit Passwort (nur ein Konto, meine Mutter).
- **Aufnahme hinzufügen**: Datei wählen (MP3/M4A), Titel, Kategorie, optional eine kurze Beschreibung → „Für alle freigeben“. Die Dauer wird automatisch ausgelesen. Ein Upload-Fortschritt wird angezeigt, denn die Dateien sind oft 30–80 MB groß.
- **Liste aller Aufnahmen**: Reihenfolge per Drag & Drop ändern, Schalter „sichtbar“, Titel/Kategorie bearbeiten, löschen (mit Rückfrage).
- **Kategorien** anlegen, umbenennen, sortieren.
- **Kurs-Code** anzeigen, ändern und als Link oder QR-Code teilen.
- **Kursinfo-Text** bearbeiten.

## Technik

- Frontend: **Vite + Vanilla TypeScript oder Svelte** (bitte eins vorschlagen und kurz begründen). Kein schweres Framework, die App soll klein und schnell sein.
- PWA: Web App Manifest (Name, Icons, `display: standalone`, Theme-Farbe `#4A6349`, Hintergrund `#F6F1E7`), Service Worker (z. B. mit `vite-plugin-pwa` / Workbox). Die App-Hülle wird immer gecacht, Audiodateien nur auf Wunsch.
- Audio: ein einziges `<audio>`-Element für die ganze App, Range-Requests müssen vom Server unterstützt werden (für Spulen und iOS).
- **Backend**: Bitte schlage mir zuerst zwei Varianten vor und **warte auf meine Entscheidung**, bevor du baust:
  - A) **Supabase** (Storage für Audios, Postgres für Metadaten, Auth für die Kursleitung)
  - B) **Selbst gehostet auf meinem Raspberry Pi mit Docker** (z. B. kleiner Node/Express- oder PocketBase-Server, Erreichbarkeit von außen über einen Tunnel/Reverse Proxy)
  
  Nenne jeweils Kosten, Aufwand, Datenschutz (Serverstandort EU) und was passiert, wenn viele Teilnehmende gleichzeitig hören.
- Der Kurs-Code wird serverseitig geprüft. Audio-URLs sind nicht ohne Code abrufbar (signierte URLs oder ein Token).
- Keine Tracking-Dienste, keine Cookies außer den technisch nötigen.

## Vorgehen

Arbeite in Etappen und zeig mir nach jeder Etappe, was fertig ist und wie ich es teste:

1. Backend-Vorschlag (siehe oben) → auf meine Antwort warten
2. Projektgerüst + Design-System (CSS-Variablen, Schriften, Grundkomponenten) + statische Übungsliste mit Beispieldaten
3. Player mit Media Session und gespeicherter Position → **ich teste auf einem echten iPhone mit gesperrtem Bildschirm**
4. Offline-Speichern (Service Worker, Cache, Tab „Offline“)
5. Backend anbinden + Kurs-Code
6. Kursleitungs-Bereich (Login, Upload, Sortieren, Sichtbarkeit, Kategorien, Kursinfo)
7. Feinschliff: Installationshilfe, Icons, Fehlermeldungen in einfachem Deutsch, README mit Anleitung zum Betrieb

Allgemein:
- Alle Texte in der App auf **Deutsch**, in ruhigem, freundlichem Ton (Du-Form gegenüber Teilnehmenden).
- Platzhalter wie `[Name der Kursleiterin]` und `[Kursname]` an einer zentralen Stelle konfigurierbar machen.
- Wenn etwas auf iOS nicht zuverlässig geht (z. B. Hintergrund-Audio in der installierten PWA), sag es mir offen und schlag eine Lösung vor, statt es zu verstecken.
- Die Zeitangaben in den Entwürfen (z. B. „12:04“, „−32:56“) sind nur Beispielwerte. Echte Dauern kommen aus den Audiodateien.
