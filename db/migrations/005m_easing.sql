-- 005m_easing.sql — Sprint 6: masa "mulai ringan" setelah sakit berakhir di ride pertama (keputusan pemilik 2026-12-23).
insert into config_value (key, value, description) values
 ('saf.easing_max_days', '7', 'BR-SAF-05 paling lama sesi diringankan setelah bebas gejala bila belum ada ride (T3)');
