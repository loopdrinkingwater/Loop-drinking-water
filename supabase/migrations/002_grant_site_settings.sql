-- Fix PostgreSQL table privileges (42501 permission denied) on public.site_settings
-- RLS policies in 001_initial_schema.sql continue to restrict writes to admins only.

grant usage on schema public to anon, authenticated;
grant select on table public.site_settings to anon, authenticated;
grant insert, update, delete on table public.site_settings to authenticated;
