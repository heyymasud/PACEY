-- 005f_hr_estimate.sql — zona HR sementara dari usia (BR-PRG-16) sampai intervals.icu punya zona. Angka awal T3, disetujui pemilik 2026-12-22.
insert into config_value (key, value, description) values
 ('hr.estimate', '{"max_base":208,"max_per_year":0.7,"zone_upper_pct":[60,70,80,90,100]}', 'BR-PRG-16 HR maks = max_base - max_per_year x usia; batas atas Zona 1-5 dalam % HR maks');
