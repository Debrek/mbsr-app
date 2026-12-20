-- Die Edge Function „catalog“ liest mit dem internen Admin-Zugang (service_role).
-- Neue Supabase-Projekte vergeben dafür keine Tabellenrechte mehr automatisch.
grant select, insert, update, delete on public.categories, public.recordings, public.settings, public.admins to service_role;
grant execute on function public.is_admin() to service_role;
