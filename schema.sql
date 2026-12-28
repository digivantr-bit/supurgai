-- SupurgAI Production PostgreSQL + pgvector Schema
-- Supabase SQL Editor'de doğrudan çalıştırılabilir.

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- 1. Kanonik Ürün Kataloğu (Tek Gerçek Kaynak)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sku text unique,                           -- Üretici model kodu (deduplication anahtarı)
  category text not null check (category in ('robot', 'air')),
  brand text not null,
  name text not null,
  rating numeric(2,1) not null default 0 check (rating between 0 and 5),
  review_count int not null default 0,
  -- Robot süpürge alanları
  suction_pa int,
  height_mm numeric(5,1),
  threshold_mm int,
  battery_min int,
  navigation text,
  mop_type text,
  -- Hava temizleyici alanları
  cadr_m3h int,
  room_area_m2 int,
  noise_min_db numeric(4,1),
  noise_max_db numeric(4,1),
  filter_type text,
  weight_kg numeric(4,1),
  -- Ortak AI & SEO alanları
  feature_tags text[] not null default '{}',
  source_url text,
  embedding vector(768),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category_active on public.products(category, is_active);
create index if not exists idx_products_tags on public.products using gin(feature_tags);

-- 2. Yedek Parça / Sarf Malzemesi (3 Yıllık TCO & Tekrarlayan Gelir)
create table if not exists public.consumables (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  kind text not null check (kind in ('hepa_filter', 'dust_bag', 'mop_pad', 'main_brush', 'side_brush', 'combo_kit')),
  title text not null,
  replace_every_months int not null default 6,
  est_price_try numeric(10,2) not null,
  affiliate_url text,
  updated_at timestamptz not null default now()
);

-- 3. Satıcı Teklifleri (Çoklu Affiliate Ağı)
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  merchant text not null,                    -- 'amazon_tr', 'trendyol', 'hepsiburada', 'roborock_tr' vb.
  external_id text not null,
  warranty_type text not null default 'unknown' check (warranty_type in ('official', 'importer', 'unknown')),
  price_try numeric(12,2) not null,
  currency text not null default 'TRY',
  in_stock boolean not null default true,
  affiliate_network text not null default 'direct',
  raw_affiliate_url text not null,
  commission_rate numeric(4,2) default 0,
  last_checked_at timestamptz not null default now(),
  unique(merchant, external_id)
);

create index if not exists idx_offers_product_price on public.offers(product_id, in_stock, price_try);

-- 4. Fiyat Geçmişi (Yalnızca Fiyat Değişince Satır Eklenir)
create table if not exists public.price_history (
  id bigserial primary key,
  offer_id uuid not null references public.offers(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  price_try numeric(12,2) not null,
  recorded_at timestamptz not null default now()
);

create index if not exists idx_price_history_product_time on public.price_history(product_id, recorded_at desc);

-- 5. Kampanyalar & Kuponlar
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  merchant text not null,
  title text not null,
  coupon_code text,
  discount_pct numeric(5,2),
  is_verified_drop boolean not null default false,
  is_sponsored boolean not null default false, -- Sıralama skorundan İZOLE tutulur
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- 6. AI Yorum & Video Sentezleri (Asenkron Batch Worker Yazar)
create table if not exists public.review_insights (
  id uuid primary key default gen_random_uuid(),
  product_id uuid unique not null references public.products(id) on delete cascade,
  pros jsonb not null default '[]'::jsonb,
  cons jsonb not null default '[]'::jsonb,
  chronic_issues jsonb not null default '[]'::jsonb,
  video_refs jsonb not null default '[]'::jsonb, -- [{title, youtubeId, timestampSec}]
  updated_at timestamptz not null default now()
);

-- 7. Kullanıcı Profili, Fiyat Alarmları & Cihaz Garajı
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  room_area_m2 int default 55,
  saved_tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.price_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  target_price_try numeric(12,2) not null,
  is_active boolean not null default true,
  last_notified_at timestamptz,
  created_at timestamptz not null default now(),
  unique(user_id, product_id)
);

create table if not exists public.user_garage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  purchased_at date,
  last_filter_replaced_at date,
  created_at timestamptz not null default now()
);

-- 8. Affiliate Tıklama Takibi (Kuzey Yıldızı Metriği)
create table if not exists public.affiliate_clicks (
  id bigserial primary key,
  offer_id uuid not null references public.offers(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  source_page text,
  sub_id text not null,
  utm_source text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists idx_clicks_created on public.affiliate_clicks(created_at desc);

-- 9. Buy-Back Amortisman Kuralları & Partner Lead Kayıtları
create table if not exists public.buyback_rules (
  id uuid primary key default gen_random_uuid(),
  category text unique not null check (category in ('robot', 'air')),
  base_retention numeric(4,3) not null,      -- ör. 0.620
  monthly_decay numeric(4,3) not null,       -- ör. 0.982
  mint_multiplier numeric(4,3) not null default 1.000,
  good_multiplier numeric(4,3) not null default 0.860,
  fair_multiplier numeric(4,3) not null default 0.680,
  box_bonus numeric(4,3) not null default 1.070,
  no_box_penalty numeric(4,3) not null default 0.940
);

create table if not exists public.buyback_leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  category text not null check (category in ('robot', 'air')),
  original_price_try numeric(12,2) not null,
  age_months int not null,
  condition text not null check (condition in ('mint', 'good', 'fair')),
  has_box_accessories boolean not null default false,
  est_low_try numeric(12,2) not null,
  est_high_try numeric(12,2) not null,
  contact_email text not null,
  status text not null default 'new' check (status in ('new', 'sent_to_partner', 'closed')),
  created_at timestamptz not null default now()
);

-- Temel RLS (Row Level Security) Politikaları
alter table public.products enable row level security;
alter table public.offers enable row level security;
alter table public.price_history enable row level security;
alter table public.campaigns enable row level security;
alter table public.review_insights enable row level security;
alter table public.user_profiles enable row level security;
alter table public.price_alerts enable row level security;
alter table public.user_garage enable row level security;

create policy "Public read products" on public.products for select using (is_active = true);
create policy "Public read offers" on public.offers for select using (true);
create policy "Public read history" on public.price_history for select using (true);
create policy "Public read active campaigns" on public.campaigns for select using (expires_at > now());
create policy "Public read insights" on public.review_insights for select using (true);

create policy "Own profile" on public.user_profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Own alerts" on public.price_alerts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own garage" on public.user_garage for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 10. Kendi Kendine Öğrenen Gerçek Kullanım Sinyalleri (Data Flywheel)
create table if not exists public.user_feedback_signals (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  would_buy_again boolean not null,
  filter_months_lasted int,
  issue_tag text not null default 'none' check (issue_tag in ('none', 'tangle', 'navigation', 'noise', 'odor', 'service')),
  short_note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_feedback_product on public.user_feedback_signals(product_id);
alter table public.user_feedback_signals enable row level security;
create policy "Own feedback insert" on public.user_feedback_signals for insert with check (auth.uid() = user_id);
create policy "Own feedback read" on public.user_feedback_signals for select using (auth.uid() = user_id);
