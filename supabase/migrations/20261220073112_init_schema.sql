-- MBSR-App: Grundstruktur
--
-- Teilnehmende haben KEINEN direkten Zugriff auf Tabellen oder Dateien.
-- Sie bekommen Übungen nur über die Edge Function „catalog“, die den Kurs-Code prüft
-- und zeitlich begrenzte Audio-Adressen ausgibt.
-- Die Kursleitung (Konto in public.admins) darf alles verwalten.

-- ---------- Tabellen ----------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 80),
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.recordings (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 120),
  category_id uuid references public.categories (id) on delete set null,
  description text check (description is null or length(description) <= 1000),
  duration_sec integer not null default 0 check (duration_sec >= 0),
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  storage_path text not null unique,
  sort integer not null default 0,
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

create index recordings_category_sort on public.recordings (category_id, sort);

-- Genau eine Zeile mit den Kurs-Einstellungen
create table public.settings (
  id integer primary key default 1 check (id = 1),
  course_code text not null check (length(course_code) between 4 and 40),
  course_info text not null default '' check (length(course_info) <= 5000),
  updated_at timestamptz not null default now()
);

-- Wer zur Kursleitung gehört (ein Konto: die Kursleiterin)
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- ---------- Zugriffsrechte ----------

alter table public.categories enable row level security;
alter table public.recordings enable row level security;
alter table public.settings enable row level security;
alter table public.admins enable row level security;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Anonyme Aufrufe: nichts. Angemeldete: nur, wenn Kursleitung (über RLS).
revoke all on public.categories, public.recordings, public.settings, public.admins from anon;
grant select, insert, update, delete on public.categories, public.recordings, public.settings to authenticated;
grant select on public.admins to authenticated;

create policy "Kursleitung verwaltet Kategorien" on public.categories
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Kursleitung verwaltet Aufnahmen" on public.recordings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Kursleitung verwaltet Einstellungen" on public.settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Eigener Admin-Eintrag sichtbar" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- ---------- Speicher für Audiodateien (privat) ----------

insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'audio',
  'audio',
  false,
  array['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/m4a', 'audio/aac']
);

create policy "Kursleitung liest Audio" on storage.objects
  for select to authenticated using (bucket_id = 'audio' and (select public.is_admin()));

create policy "Kursleitung lädt Audio hoch" on storage.objects
  for insert to authenticated with check (bucket_id = 'audio' and (select public.is_admin()));

create policy "Kursleitung ändert Audio" on storage.objects
  for update to authenticated using (bucket_id = 'audio' and (select public.is_admin()));

create policy "Kursleitung löscht Audio" on storage.objects
  for delete to authenticated using (bucket_id = 'audio' and (select public.is_admin()));

-- ---------- Startwerte ----------

insert into public.categories (name, sort) values
  ('Body Scan', 1),
  ('Atem & Sitzen', 2),
  ('Achtsames Yoga', 3),
  ('Für den Alltag', 4);

-- Zufälliger Start-Code (steht bewusst nicht im öffentlichen Repository);
-- die Kursleitung kann ihn später im Verwaltungsbereich ändern.
insert into public.settings (course_code, course_info)
values (
  'KURS-' || upper(substr(md5(gen_random_uuid()::text), 1, 6)),
  'Schön, dass du dabei bist!

Hier findest du alle Übungen aus unserem Kurs zum Nachhören. Nimm dir Zeit, such dir einen ruhigen Ort und sei freundlich mit dir – es gibt kein Richtig oder Falsch.'
);
