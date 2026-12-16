-- Run this entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null check (category in ('Scholarships','Tech Awareness','Study Visas')),
  excerpt text,
  cover_image text,
  content text not null default '',
  apply_label text,
  apply_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_status_created_idx on public.articles(status, created_at desc);
create index if not exists articles_category_idx on public.articles(category);
alter table public.articles enable row level security;

-- Public visitors can only read published articles.
drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles" on public.articles
for select to anon, authenticated using (status = 'published');

-- Only a user whose Supabase app_metadata role is admin can manage all articles.
drop policy if exists "Admins can manage articles" on public.articles;
create policy "Admins can manage articles" on public.articles
for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- After creating your admin user in Authentication > Users, run this separately
-- with your actual login email. Never expose the Supabase service-role key.
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'YOUR_ADMIN_EMAIL';
