-- 002_panels_and_sponsors.sql
-- Admin, Sponsor/Marka (/partner) ve Kullanici Evim (/evim) panelleri icin ek tablolar.
-- Sponsorluk alanlari organik AI skorlama kolonlarindan tamamen bagimsizdir.

CREATE TABLE IF NOT EXISTS sponsor_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_slug TEXT NOT NULL,                 -- orn: 'mova'
  partner_name TEXT NOT NULL,                 -- orn: 'MOVA'
  placement_key TEXT NOT NULL,                -- 'hero_showcase' | 'compare_banner' | 'launch_card'
  title TEXT NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft',       -- 'draft' | 'active' | 'paused' | 'ended'
  disclosure_label TEXT NOT NULL DEFAULT 'Sponsorlu Vitrin',
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sponsor_daily_metrics (
  id BIGSERIAL PRIMARY KEY,
  campaign_id UUID NOT NULL REFERENCES sponsor_campaigns(id) ON DELETE CASCADE,
  metric_date DATE NOT NULL,
  impressions INT NOT NULL DEFAULT 0,
  outbound_clicks INT NOT NULL DEFAULT 0,
  compare_selections INT NOT NULL DEFAULT 0,
  UNIQUE (campaign_id, metric_date)
);

CREATE TABLE IF NOT EXISTS buyback_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  model_label TEXT NOT NULL,
  age_months INT NOT NULL,
  condition_grade TEXT NOT NULL,              -- 'excellent' | 'good' | 'fair'
  estimated_min_try INT NOT NULL,
  estimated_max_try INT NOT NULL,
  contact_email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',     -- 'pending' | 'forwarded' | 'closed'
  partner_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_garage_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  model_label TEXT NOT NULL,
  purchased_at DATE,
  hepa_interval_days INT DEFAULT 180,
  bag_interval_days INT DEFAULT 60,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sponsor_campaigns_partner ON sponsor_campaigns(partner_slug, status);
CREATE INDEX IF NOT EXISTS idx_buyback_requests_status ON buyback_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_garage_email ON user_garage_devices(user_email);
