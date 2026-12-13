-- LOOP Drinking Water — Supabase PostgreSQL Schema & Row Level Security
-- Run this migration in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Admin Profiles (controls access to Admin Dashboard writes)
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default 'LOOP Administrator',
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'editor')),
  created_at timestamptz not null default now()
);

alter table public.admin_profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_profiles
    where id = auth.uid()
  );
$$;

create policy "Admins can view own and team profiles"
  on public.admin_profiles for select
  to authenticated
  using (public.is_admin());

-- 2. Products Catalog
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  size_label text not null,
  volume_ml integer not null default 500,
  short_description text not null,
  description text not null,
  packaging_info text not null default 'Configurable case packaging',
  price_bdt numeric(10,2),
  price_display text not null default 'Contact for pricing',
  is_available boolean not null default true,
  is_featured boolean not null default false,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "Public can read available products"
  on public.products for select
  using (true);

create policy "Admins can manage products"
  on public.products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Customers Directory
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_name text,
  email text,
  phone text not null,
  address text,
  city text,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.customers enable row level security;

create policy "Admins can manage customers"
  on public.customers for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Standard Orders / Order Inquiries
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  company_name text,
  email text not null,
  phone text not null,
  delivery_address text not null,
  delivery_city text not null default 'Dhaka',
  items jsonb not null default '[]'::jsonb,
  total_cases integer not null default 1,
  estimated_total_bdt numeric(12,2),
  notes text,
  status text not null default 'new' check (status in ('new', 'reviewing', 'confirmed', 'dispatched', 'completed', 'cancelled')),
  delivery_status text not null default 'pending' check (delivery_status in ('pending', 'scheduled', 'in_transit', 'delivered')),
  internal_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Anyone can submit order inquiry"
  on public.orders for insert
  with check (true);

create policy "Admins can read and manage orders"
  on public.orders for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Custom Label Requests
create table if not exists public.custom_label_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  customer_name text not null,
  business_name text not null,
  email text not null,
  phone text not null,
  bottle_size text not null,
  quantity integer not null check (quantity > 0),
  event_or_business_type text not null,
  delivery_location text not null,
  required_delivery_date date not null,
  logo_file_url text,
  logo_file_name text,
  label_design_url text,
  label_design_name text,
  additional_instructions text default '',
  status text not null default 'new' check (status in ('new', 'design_review', 'quoted', 'approved', 'in_production', 'completed', 'cancelled')),
  internal_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.custom_label_requests enable row level security;

create policy "Anyone can submit custom label request"
  on public.custom_label_requests for insert
  with check (true);

create policy "Admins can manage custom label requests"
  on public.custom_label_requests for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Bulk Inquiries
create table if not exists public.bulk_inquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  contact_name text not null,
  organization_name text not null,
  email text not null,
  phone text not null,
  product_selection text not null,
  quantity integer not null check (quantity > 0),
  delivery_location text not null,
  preferred_delivery_date date not null,
  special_instructions text default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'confirmed', 'completed', 'archived')),
  internal_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.bulk_inquiries enable row level security;

create policy "Anyone can submit bulk inquiry"
  on public.bulk_inquiries for insert
  with check (true);

create policy "Admins can manage bulk inquiries"
  on public.bulk_inquiries for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 7. Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  email text not null,
  phone text not null,
  inquiry_type text not null default 'General Inquiry',
  message text not null,
  status text not null default 'unread' check (status in ('unread', 'replied', 'archived')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create policy "Anyone can send contact message"
  on public.contact_messages for insert
  with check (true);

create policy "Admins can manage contact messages"
  on public.contact_messages for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 8. News & Media
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'Company Update',
  excerpt text not null,
  content text not null,
  image_url text,
  published_at date not null default current_date,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.news enable row level security;

create policy "Public can read published news"
  on public.news for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage news"
  on public.news for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 9. FAQs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'General',
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.faqs enable row level security;

create policy "Public can read faqs"
  on public.faqs for select
  using (true);

create policy "Admins can manage faqs"
  on public.faqs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 10. Gallery (Photos & Videos)
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  media_type text not null default 'photo' check (media_type in ('photo', 'video')),
  media_url text not null,
  caption text default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.gallery enable row level security;

create policy "Public can read gallery"
  on public.gallery for select
  using (true);

create policy "Admins can manage gallery"
  on public.gallery for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 11. Quality Certificates & Lab Documents
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuing_body text not null,
  status_label text not null default 'Pending Upload',
  file_url text,
  notes text default '',
  updated_at timestamptz not null default now()
);

alter table public.certificates enable row level security;

create policy "Public can read certificates"
  on public.certificates for select
  using (true);

create policy "Admins can manage certificates"
  on public.certificates for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 12. Site Settings (Singleton key='default')
create table if not exists public.site_settings (
  key text primary key default 'default',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Admins can update site settings"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 13. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers for insert
  with check (true);

create policy "Admins can view subscribers"
  on public.newsletter_subscribers for select
  to authenticated
  using (public.is_admin());

-- Storage Buckets Setup (run in Supabase Dashboard or SQL Editor)
insert into storage.buckets (id, name, public)
values ('loop-media', 'loop-media', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('custom-labels', 'custom-labels', false)
on conflict (id) do nothing;

create policy "Public read loop-media"
  on storage.objects for select
  using (bucket_id = 'loop-media');

create policy "Admins manage loop-media"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'loop-media' and public.is_admin())
  with check (bucket_id = 'loop-media' and public.is_admin());

create policy "Anyone upload custom-labels"
  on storage.objects for insert
  with check (bucket_id = 'custom-labels');

create policy "Admins read custom-labels"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'custom-labels' and public.is_admin());
