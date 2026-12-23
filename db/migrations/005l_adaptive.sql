-- 005l_adaptive.sql — Sprint 6: keselamatan, cuaca, penyesuaian harian, dan sakit.
alter table session add column ride_time time;                                          -- jam khusus sesi ini setelah usulan cuaca disetujui; null = jam gowes di profil
alter table session add column cause text check (cause ~ '^(terlewat|keselamatan|ride:[0-9]+)$'); -- kenapa sistem membuat baris ini; dipakai untuk mengembalikan sesi asli dan mencegah penyesuaian dobel
alter table wellness add column illness text check (illness in ('berat','pilek'));      -- jawaban lanjutan check-in "sakit" (BR-SAF-05); null = tidak dijawab, dianggap berat

-- Satu peringatan kelelahan per hari; bendera merah punya siklusnya sendiri (§ 6.3).
create unique index safety_alert_daily on safety_alert (user_id, date) where level <> 'merah';
-- Mencari sesi pengganti dari sesi asalnya (terlewat, keselamatan).
create index session_replaces on session (replaces_session_id) where replaces_session_id is not null;

insert into config_value (key, value, description) values
 ('saf.rhr_baseline_min_days', '14',  'BR-SAF-01 (b) minimal hari ber-HR istirahat di jendela 30 hari; kurang dari ini sinyalnya tidak dinilai (T3)'),
 ('saf.lighten_ratio',         '0.7', 'BR-SAF-01 Perhatian: sesi santai dipersingkat ke rasio ini (keputusan pemilik 2026-12-23, T3)'),
 ('saf.symptom_free_days',     '2',   'BR-SAF-05 hari bebas gejala sebelum mulai ringan (48 jam, T3)'),
 ('wea.thresholds', '{"hot_c":32,"danger_c":39,"aqi_reduce":151,"aqi_stop":201}', 'BR-WEA-01 batas heat index (°C) dan US AQI, inklusif'),
 ('wea.shorten_ratio',         '0.7', 'BR-WEA-01 sesi berat saat panas atau AQI sedang dipersingkat ke rasio ini (T3)');
update config_value set description = 'FR-WEA-04, OQ-19 selesai: keputusan pemilik 2026-12-23' where key = 'wea.evening_notify_time';
