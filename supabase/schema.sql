-- SuperTimes Watch Boutique - Supabase Schema
-- Run this in your Supabase SQL Editor (safe to re-run when upgrading)

create extension if not exists pgcrypto;

-- 1. Watches Catalogue Table
create table if not exists public.watches (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  sku text not null unique,
  brand text not null,
  category text not null default 'Analog',
  gender text not null default 'Guys',
  vibe text not null default 'Elevated Casual',
  price integer not null check (price >= 0),
  mrp integer not null check (mrp >= 0),
  rating numeric(2,1) not null default 4.6,
  reviews_count integer not null default 12,
  badge text check (badge in ('Best Seller', 'New Arrival', 'Trending') or badge is null),
  colors jsonb not null default '[]'::jsonb,
  strap_material text not null default 'Stainless Steel',
  dial_color text not null default 'Black',
  water_resistance text not null default '5 ATM / 50m',
  warranty text not null default '24 Months Brand Warranty',
  description text not null default '',
  images text[] not null default '{}',
  in_stock boolean not null default true,
  is_trending boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Drop legacy fixed brand/category/gender checks if upgrading an existing database
alter table public.watches drop constraint if exists watches_brand_check;
alter table public.watches drop constraint if exists watches_category_check;
alter table public.watches drop constraint if exists watches_gender_check;

-- 2. Store, Navigation, Brand & Filter Settings Table (singleton row id = 1)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  shop_name text not null default 'SUPERTIMES',
  tagline text not null default 'Authorized Titan, Sonata & Fastrack Boutique',
  whatsapp_number text not null default '919876543210',
  store_address text not null default 'Main Market Road, Watch Plaza, Ground Floor',
  store_hours text not null default 'Mon – Sun • 10:00 AM – 9:00 PM',
  promo_banner_text text not null default 'DISCOVER YOUR STYLE. EXPLORE OUR LATEST COLLECTIONS.',
  marquee_text text not null default 'A WATCH FOR EVERY MOMENT  •  TITAN HERITAGE  •  SONATA EVERYDAY  •  FASTRACK EDGE  •  ORDER VIA WHATSAPP',
  brands jsonb not null default '[]'::jsonb,
  categories jsonb not null default '[]'::jsonb,
  vibes jsonb not null default '[]'::jsonb,
  genders jsonb not null default '["Guys","Girls","Unisex"]'::jsonb,
  price_ranges jsonb not null default '[]'::jsonb,
  hero_slides jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Safe column additions if upgrading an existing store_settings table
alter table public.store_settings add column if not exists brands jsonb not null default '[]'::jsonb;
alter table public.store_settings add column if not exists categories jsonb not null default '[]'::jsonb;
alter table public.store_settings add column if not exists vibes jsonb not null default '[]'::jsonb;
alter table public.store_settings add column if not exists genders jsonb not null default '["Guys","Girls","Unisex"]'::jsonb;
alter table public.store_settings add column if not exists price_ranges jsonb not null default '[]'::jsonb;
alter table public.store_settings add column if not exists hero_slides jsonb not null default '[]'::jsonb;

-- 3. Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_watches_updated_at on public.watches;
create trigger trg_watches_updated_at
  before update on public.watches
  for each row execute function public.set_updated_at();

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

-- 4. Row Level Security (RLS)
alter table public.watches enable row level security;
alter table public.store_settings enable row level security;

drop policy if exists "Public can read watches" on public.watches;
create policy "Public can read watches"
  on public.watches for select
  using (true);

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings for select
  using (true);

drop policy if exists "Authenticated users can insert watches" on public.watches;
create policy "Authenticated users can insert watches"
  on public.watches for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated users can update watches" on public.watches;
create policy "Authenticated users can update watches"
  on public.watches for update
  to authenticated
  using (true);

drop policy if exists "Authenticated users can delete watches" on public.watches;
create policy "Authenticated users can delete watches"
  on public.watches for delete
  to authenticated
  using (true);

drop policy if exists "Authenticated users can update settings" on public.store_settings;
create policy "Authenticated users can update settings"
  on public.store_settings for update
  to authenticated
  using (true);

-- 5. Storage Bucket for Watch & Brand Images
insert into storage.buckets (id, name, public)
values ('watch-images', 'watch-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view watch images" on storage.objects;
create policy "Public can view watch images"
  on storage.objects for select
  using (bucket_id = 'watch-images');

drop policy if exists "Authenticated users can upload watch images" on storage.objects;
create policy "Authenticated users can upload watch images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'watch-images');

drop policy if exists "Authenticated users can delete watch images" on storage.objects;
create policy "Authenticated users can delete watch images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'watch-images');
