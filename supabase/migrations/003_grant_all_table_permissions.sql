-- Grant PostgreSQL table privileges required alongside Row Level Security policies in 001_initial_schema.sql.
-- Run this once in the Supabase SQL Editor to fix "permission denied for table ..." (code 42501) errors.

grant usage on schema public to anon, authenticated;

-- Publicly readable catalog & CMS tables (writes restricted to admins via RLS)
grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;

grant select on table public.news to anon, authenticated;
grant insert, update, delete on table public.news to authenticated;

grant select on table public.faqs to anon, authenticated;
grant insert, update, delete on table public.faqs to authenticated;

grant select on table public.gallery to anon, authenticated;
grant insert, update, delete on table public.gallery to authenticated;

grant select on table public.certificates to anon, authenticated;
grant insert, update, delete on table public.certificates to authenticated;

grant select on table public.site_settings to anon, authenticated;
grant insert, update, delete on table public.site_settings to authenticated;

-- Publicly submittable inquiry & lead tables (reads/updates restricted to admins via RLS)
grant insert on table public.orders to anon, authenticated;
grant select, update, delete on table public.orders to authenticated;

grant insert on table public.custom_label_requests to anon, authenticated;
grant select, update, delete on table public.custom_label_requests to authenticated;

grant insert on table public.bulk_inquiries to anon, authenticated;
grant select, update, delete on table public.bulk_inquiries to authenticated;

grant insert on table public.contact_messages to anon, authenticated;
grant select, update, delete on table public.contact_messages to authenticated;

grant insert on table public.newsletter_subscribers to anon, authenticated;
grant select, delete on table public.newsletter_subscribers to authenticated;

-- Admin-only tables (further protected by public.is_admin() RLS policies)
grant select on table public.admin_profiles to authenticated;
grant select, insert, update, delete on table public.customers to authenticated;
