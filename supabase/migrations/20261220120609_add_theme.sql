-- Design der App, von der Kursleitung im Verwaltungsbereich wählbar (Namen: src/lib/theme.ts).
-- Bestehende Rechte gelten weiter: lesen/ändern nur Kursleitung, Teilnehmende bekommen es über „catalog“.
alter table public.settings
  add column theme text not null default 'salbei'
  check (theme ~ '^[a-z]{1,30}$');
