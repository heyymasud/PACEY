-- 005d_program_config.sql — angka awal (T3) mesin aturan program yang belum ada di 005 (arsitektur § 3.3c).
insert into config_value (key, value, description) values
 ('prg.load_per_hour', '{"1":30,"2":50,"3":70,"4":90}', 'BR-PRG-03 perkiraan beban per jam tiap zona, hanya untuk perencanaan'),
 ('prg.long_ride',     '{"start_min":90,"growth_ratio":1.1}', 'PRD § 8.3 ride panjang naik bertahap: maks start_min, atau ride terpanjang 4 minggu terakhir x growth_ratio');
