-- 011_ride_review.sql — ulasan ride dari mesin aturan, sebab ride berat, dan sepeda (brief insight-alasan.md; disetujui pemilik 2026-12-29).
insert into config_value (key, value, description) values
 ('ins.review', '{"marker_min":3,"slow_start_min":10,"hilly_m_per_km":10,"short_sleep_h":6,"late_hour":22,"repeat_window":8,"heavy_bike_kg":13,"cause_max_age_days":21,"history_min_rides":3}',
  'FR-INS-02 (T3), penilaian sendiri 2026-12-29: menit minimal bagian yang ditandai, lama awal pelan, rute menanjak (m per km), tidur kurang (jam), jam selesai yang dekat waktu tidur, jarak ulang kalimat (ulasan), bobot sepeda yang terasa di tanjakan (kg), umur sebab yang masih diingat (hari), ride minimal untuk membandingkan')
on conflict (key) do update set value = excluded.value, description = excluded.description;

-- Garasi (tahap 2). Bobot boleh kosong; dipakai untuk membaca ride menanjak.
create table bike (
  id         bigint generated always as identity primary key,
  user_id    text not null references "user"(id) on delete cascade,
  name       text not null check (length(name) between 1 and 40),
  kind       text not null check (kind in ('road','mtb','gravel','harian')),
  weight_kg  numeric(4,1) check (weight_kg between 4 and 60),
  created_at timestamptz not null default now(),
  unique (id, user_id)                                                                                    -- 005a: FK hanya ke baris pengguna yang sama
);
create index bike_user on bike (user_id);
alter table bike enable row level security;
alter table bike force row level security;
create policy own_rows on bike using (user_id = app_uid()) with check (user_id = app_uid());

alter table activity
  add column bike_id bigint,                                                                             -- null = dipilih otomatis menurut jenis ride
  add column heavy_cause text check (heavy_cause in ('tanjakan','teman','semangat','capek')),            -- FR-INS-04: "Yang bikin berat apa?"
  add constraint activity_bike_id_fkey foreign key (bike_id, user_id) references bike(id, user_id) on delete set null (bike_id);

-- 'siap' = dipilih mesin aturan. Nilai lama tetap diizinkan supaya versi sebelumnya masih bisa berjalan saat rollback.
alter table insight drop constraint insight_status_check;
alter table insight add constraint insight_status_check check (status in ('pending','ai_ok','fallback','siap'));
alter table insight no force row level security; -- hanya di dalam transaksi migrasi ini, lihat 005e
update insight set status = 'pending', sections = '{}', model = null, updated_at = now();
alter table insight force row level security;
