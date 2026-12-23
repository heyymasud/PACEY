-- 005h_fueling.sql — daftar fueling terkurasi (OQ-08) dan tabel cairan (OQ-06), disetujui pemilik 2026-12-23.
-- Sumber, porsi, dan alasan tiap item: docs/shared/requirement/fuel-items.md.
-- Tag: saat_ride / sebelum_ride = kapan dipakai; bahan_tunggal = isinya bisa dipastikan. Tanpa bahan_tunggal, item tidak ditawarkan
-- ke pengguna dengan alergi, vegetarian, atau pantangan: yang tidak diketahui tidak dianggap aman (BR-FUE-05).
alter table fuel_item add column source_ref text; -- kode TKPI atau barcode label; null = item pengguna
alter table fuel_stock add column added_at timestamptz not null default now(); -- yang terbaru dipakai lebih dulu di rencana
alter table fuel_item no force row level security; -- hanya di dalam transaksi migrasi ini, lihat 005e
insert into fuel_item (name, kind, carb_g_per_portion, portion_desc, tags, source, source_ref) values
 ('Pisang ambon',       'makanan', 12.0, '1 buah sedang',            '{saat_ride,sebelum_ride,bahan_tunggal,buah}', 'tkpi', 'ER0074'),
 ('Gula aren',          'makanan',  9.2, '1 sendok makan (10 g)',    '{saat_ride,bahan_tunggal,gula,nira,palem}',   'tkpi', 'MP0005'),
 ('Madu',               'makanan', 11.9, '1 sendok makan (15 g)',    '{saat_ride,bahan_tunggal,hewani,lebah,gula}', 'tkpi', 'MP0010'),
 ('Sale pisang',        'makanan', 19.8, '30 g',                     '{saat_ride}',                                 'tkpi', 'EP0012'),
 ('Dodol',              'makanan', 15.6, '30 g',                     '{saat_ride}',                                 'tkpi', 'AP0219'),
 ('Wingko',             'makanan', 25.5, '50 g',                     '{saat_ride}',                                 'tkpi', 'AP0113'),
 ('Getuk singkong',     'makanan', 23.5, '50 g',                     '{saat_ride}',                                 'tkpi', 'BP0029'),
 ('Biskuit marie',      'makanan', 21.0, '30 g',                     '{saat_ride,sebelum_ride,gluten}',             'tkpi', 'AP0171'),
 ('Roti putih',         'makanan', 20.0, '2 iris (40 g)',            '{saat_ride,sebelum_ride,gluten}',             'tkpi', 'AP0024'),
 ('Singkong kukus',     'makanan', 36.0, '1 potong sedang (100 g)',  '{sebelum_ride,bahan_tunggal,umbi}',           'tkpi', 'BP0008'),
 ('Ubi kuning kukus',   'makanan', 34.5, '1 biji sedang (150 g)',    '{sebelum_ride,bahan_tunggal,umbi}',           'tkpi', 'BP0011'),
 ('Kentang kukus',      'makanan', 26.0, '2 biji sedang (200 g)',    '{sebelum_ride,bahan_tunggal,umbi}',           'tkpi', 'BP0112'),
 ('Nasi putih',         'makanan', 39.0, '¾ gelas (100 g)',          '{sebelum_ride,bahan_tunggal,beras}',          'tkpi', 'AP0001'),
 ('Pocari Sweat 500 ml',                  'produk', 30.0, '1 botol',        '{saat_ride}',                       'label', '8997035563414'),
 ('Pocari Sweat bubuk',                   'produk', 13.0, '1 saset (13 g)', '{saat_ride}',                       'label', '8997035120020'),
 ('Isoplus Coco 350 ml',                  'produk', 24.0, '1 botol',        '{saat_ride}',                       'label', '8998866203531'),
 ('Mizone Activ Lychee Lemon 500 ml',     'produk', 16.0, '1 botol',        '{saat_ride}',                       'label', '8992752112013'),
 ('YOU C1000 Orange Water 500 ml',        'produk', 40.0, '1 botol',        '{saat_ride}',                       'label', '8997009510123'),
 ('Fitbar Fruits Delight',                'produk', 15.0, '1 bar (20 g)',   '{saat_ride,gluten,susu,hewani}',    'label', '8992802063036');
alter table fuel_item force row level security;

update config_value set value = '{"sip_every_min":[15,20],"ml_per_h":[400,800],"hot_heat_index_c":32}',
  description = 'BR-FUE-04/07 rentang minum = titik awal ACSM 2007 untuk pelari maraton (perkiraan); heat index mulai batas panas'
  where key = 'fue.fluid_table';
