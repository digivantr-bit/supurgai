-- Migration 003: Maintenance logs, SEDDK-compliant insurance leads & KVKK zero-retention vision sessions
CREATE TABLE IF NOT EXISTS maintenance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_device_id UUID NOT NULL REFERENCES user_garage_devices(id) ON DELETE CASCADE,
  part_type TEXT NOT NULL CHECK (part_type IN ('hepa_filter', 'carbon_filter', 'dust_bag', 'main_brush', 'side_brush', 'mop_pad')),
  replaced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  next_due_at TIMESTAMPTZ NOT NULL,
  cost_try NUMERIC(10, 2),
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_maint_next_due ON maintenance_logs(next_due_at);

-- Phase-1 SEDDK-compliant lead referral only (NO direct policy underwriting on platform)
CREATE TABLE IF NOT EXISTS insurance_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_device_id UUID REFERENCES user_garage_devices(id) ON DELETE SET NULL,
  contact_email TEXT NOT NULL,
  device_brand TEXT NOT NULL,
  device_model TEXT NOT NULL,
  purchase_year INT,
  coverage_type TEXT NOT NULL DEFAULT 'extended_warranty' CHECK (coverage_type IN ('extended_warranty', 'accidental_damage')),
  partner_name TEXT,
  consent_kvkk BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent_to_partner', 'quoted', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Stores ONLY numeric calibration outputs (NO image bytes, NO image URLs - KVKK zero-retention)
CREATE TABLE IF NOT EXISTS vision_calibration_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  space_type TEXT NOT NULL CHECK (space_type IN ('home', 'office', 'workshop', 'warehouse')),
  width_m NUMERIC(6, 2) NOT NULL,
  length_m NUMERIC(6, 2) NOT NULL,
  height_m NUMERIC(5, 2) NOT NULL DEFAULT 2.80,
  area_m2 NUMERIC(8, 2) NOT NULL,
  volume_m3 NUMERIC(9, 2) NOT NULL,
  min_cadr_m3h INT NOT NULL,
  reference_scale_m NUMERIC(5, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
