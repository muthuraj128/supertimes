-- SuperTimes Watch Boutique - Supabase Schema
-- Run this in your Supabase SQL Editor

create extension if not exists pgcrypto;

-- 1. Watches Catalogue Table
create table if not exists public.watches (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  sku text not null unique,
  brand text not null check (brand in ('Titan', 'Sonata', 'Fastrack')),
  category text not null check (category in ('Analog', 'Smart', 'Digital', 'Chronograph')),
  gender text not null check (gender in ('Guys', 'Girls', 'Unisex')),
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

-- 2. Store & WhatsApp Settings Table (singleton row id = 1)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  shop_name text not null default 'SUPERTIMES',
  tagline text not null default 'Authorized Titan, Sonata & Fastrack Boutique',
  whatsapp_number text not null default '919876543210',
  store_address text not null default 'Main Market Road, Watch Plaza, Ground Floor',
  store_hours text not null default 'Mon – Sun • 10:00 AM – 9:00 PM',
  promo_banner_text text not null default 'Authorized Dealer: Titan • Sonata • Fastrack | Instant WhatsApp Ordering • 100% Genuine Warranty',
  marquee_text text not null default 'A WATCH FOR EVERY MOMENT • TITAN HERITAGE • SONATA EVERYDAY • FASTRACK EDGE • ORDER ON WHATSAPP',
  updated_at timestamptz not null default now()
);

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

-- Public read access for the storefront catalogue
drop policy if exists "Public can read watches" on public.watches;
create policy "Public can read watches"
  on public.watches for select
  using (true);

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings for select
  using (true);

-- Authenticated admin write policies (when using Supabase Auth)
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

-- 5. Storage Bucket for Watch Images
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
