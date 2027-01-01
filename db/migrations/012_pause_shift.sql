-- 012_pause_shift.sql — waktu gerak ride yang dijeda (BR-INS-09, EC-DAT-10; rencana disetujui pemilik 2027-01-01).
-- Tanpa mengisi atau menghitung ulang ride lama: itu keputusan pemilik tersendiri.
alter table activity add column source_moving_time_s int; -- angka asli intervals.icu; null = moving_time_s tidak dikoreksi

insert into config_value (key, value, description) values
 ('hr.shift_min_ratio',      '0.05', 'BR-INS-09 (T3), angka awal 2027-01-01: bagian "hanya kecepatan" dan "hanya detak" masing-masing minimal sebesar ini dari waktu gerak'),
 ('hr.shift_diff_max_ratio', '0.3',  'BR-INS-09 (T3), angka awal 2027-01-01: selisih terbesar kedua bagian itu, dari yang lebih lama'),
 ('hr.shift_time_error_max', '0.05', 'BR-INS-09 (T3), angka awal 2027-01-01: selisih waktu gerak yang masih dianggap cocok dengan jarak dibagi kecepatan rata-rata')
on conflict (key) do update set value = excluded.value, description = excluded.description;
