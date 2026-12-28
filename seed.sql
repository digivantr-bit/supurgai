-- SupurgAI Çekirdek Seed Verisi (11 doğrulanmış model + buy-back kuralları)

insert into public.buyback_rules (category, base_retention, monthly_decay, mint_multiplier, good_multiplier, fair_multiplier, box_bonus, no_box_penalty)
values
  ('robot', 0.620, 0.982, 1.000, 0.860, 0.680, 1.070, 0.940),
  ('air',   0.560, 0.982, 1.000, 0.860, 0.680, 1.070, 0.940)
on conflict (category) do nothing;

insert into public.products (slug, sku, category, brand, name, rating, suction_pa, height_mm, threshold_mm, battery_min, navigation, mop_type, cadr_m3h, room_area_m2, noise_min_db, noise_max_db, filter_type, weight_kg, feature_tags, source_url)
values
  ('roborock-saros-20-sonic', 'RR-SAROS20-SONIC', 'robot', 'Roborock', 'Roborock Saros 20 Sonic', 4.8, 36000, 79.8, 45, 190, 'İçeri çekilebilen LiDAR / dToF', 'Titreşimli + 100°C yıkama', null, null, null, null, null, null, array['pet','carpet','low_sofa','threshold','large','cables'], 'https://robotsupurgeler.com/'),
  ('roborock-qrevo-curv-2-pro', 'RR-QREVO-CURV2PRO', 'robot', 'Roborock', 'Roborock Qrevo Curv 2 Pro', 4.8, 25000, 79.8, 40, null, 'LiDAR', 'Döner mop + Dock 3.0', null, null, null, null, null, null, array['pet','carpet','low_sofa','threshold','large'], 'https://robotsupurgeler.com/'),
  ('roborock-qrevo-c-pro', 'RR-QREVO-CPRO', 'robot', 'Roborock', 'Roborock Qrevo C Pro', 4.6, 18500, 96.5, 20, null, 'LiDAR', 'FlexiArm döner mop', null, null, null, null, null, null, array['carpet','large'], 'https://robotsupurgeler.com/'),
  ('ecovacs-deebot-t90-omni', 'ECO-T90-OMNI', 'robot', 'Ecovacs', 'Ecovacs Deebot T90 Omni', 4.5, 30000, null, 24, null, 'LiDAR', 'Silindir mop + 75°C yıkama', null, null, null, null, null, null, array['pet','carpet','threshold','large','cables'], 'https://robotsupurgeler.com/'),
  ('philips-5000-xu5100', 'PH-XU5100', 'robot', 'Philips', 'Philips 5000 Serisi XU5100', 4.3, 10000, 98.0, null, 200, 'LiDAR', 'Çift döner mop + 3L istasyon', null, null, null, null, null, null, array['large','quiet'], 'https://robotsupurgeler.com/'),
  ('xiaomi-robot-vacuum-h40', 'XM-RV-H40', 'robot', 'Xiaomi', 'Xiaomi Robot Vacuum H40', 4.3, 10000, 97.0, null, 180, 'LiDAR', 'Sabit bez + 4L istasyon', null, null, null, null, null, null, array['carpet'], 'https://robotsupurgeler.com/'),
  ('xiaomi-smart-air-purifier-4-pro', 'AC-M15-SC', 'air', 'Xiaomi', 'Xiaomi Smart Air Purifier 4 Pro', 4.7, null, null, null, null, null, null, 500, 60, 33.7, 65.0, 'HEPA + Aktif Karbon', 6.8, array['pet','large','quiet'], 'https://www.mi.com/tr/product/xiaomi-smart-air-purifier-4-pro/'),
  ('xiaomi-smart-air-purifier-4', 'AC-M16-SC', 'air', 'Xiaomi', 'Xiaomi Smart Air Purifier 4', 4.6, null, null, null, null, null, null, 400, 48, 32.1, 64.0, '3ü 1 arada HEPA + Karbon', 5.6, array['pet','quiet'], 'https://www.mi.com/tr/product/xiaomi-smart-air-purifier-4/'),
  ('philips-2000i-ac2939-10', 'AC2939/10', 'air', 'Philips', 'Philips 2000i Serisi AC2939/10', 4.6, null, null, null, null, null, null, 380, 85, 30.0, 65.0, 'NanoProtect HEPA + Karbon', 5.8, array['pet','large','quiet'], 'https://www.philips.com.tr/c-p/AC2939_10/2000i-series-hava-temizleyici'),
  ('levoit-core-400s', 'LV-CORE400S', 'air', 'Levoit', 'Levoit Core 400S', 4.7, null, null, null, null, null, null, 433, 90, 24.0, 56.0, 'H13 True HEPA + Aktif Karbon', 5.0, array['pet','large','quiet'], 'https://www.levoit.com.tr/levoit-core-400s-hava-temizleyici'),
  ('levoit-core-300s', 'LV-CORE300S', 'air', 'Levoit', 'Levoit Core 300S', 4.5, null, null, null, null, null, null, 240, 50, 22.0, 50.0, '3 Aşamalı HEPA + Karbon', 2.7, array['quiet'], 'https://www.mediamarkt.com.tr/tr/product/_levoit-core-300s-hava-temizleyici-beyaz-157860340.html')
on conflict (slug) do nothing;
