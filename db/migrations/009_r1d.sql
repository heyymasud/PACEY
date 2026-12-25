-- 009_r1d.sql — event, taper, dan rencana hari H (R1-D).
create table event (                                                                      -- FR-EVT-01
  id                bigint generated always as identity primary key,
  user_id           text not null references "user"(id) on delete cascade,
  name              text not null,
  date              date not null,
  kind              text not null check (kind in ('gran_fondo','fun_ride','lomba_road','mtb','touring')),
  distance_km       numeric(6,1) not null check (distance_km > 0),
  elevation_m       numeric(7,1) check (elevation_m >= 0),
  route             jsonb,                                                                -- FR-EVT-08: ringkasan profil dan tanjakan; file GPX dan koordinatnya tidak disimpan
  water_stations_km numeric[] not null default '{}',
  is_main           boolean not null default false,
  safe_finish       boolean not null default false,                                       -- BR-EVT-04 pilihan "finish dengan aman"
  status            text not null default 'aktif' check (status in ('aktif','selesai','batal')),
  created_at        timestamptz not null default now()
);
create unique index event_one_main on event (user_id) where is_main and status = 'aktif'; -- BR-EVT-01
create index event_user_date on event (user_id, date);

alter table event enable row level security;
alter table event force row level security;
create policy own_rows on event using (user_id = app_uid()) with check (user_id = app_uid());

-- Event utama ditentukan event.is_main; kolom ini tidak pernah dipakai.
alter table goal drop column main_event_id;

insert into config_value (key, value, description) values
 ('evt.taper_days_by_ctl', '[{"below":40,"days":7},{"below":60,"days":10},{"below":null,"days":14}]',
  'BR-EVT-03 lama taper menurut CTL, angka awal sementara (T3), disetujui pemilik 2026-12-25. Rentang 7–14 hari dari BR-EVT-03, dua minggu paling efektif pada atlet terlatih (Bosquet 2007); batas 40 dan 60 penilaian sendiri. CTL tidak diketahui = baris pertama. Ditinjau di UJ-04'),
 ('evt.taper_volume_cut', '0.41',
  'BR-EVT-03 (T3), disetujui pemilik 2026-12-25: batas beban minggu taper = 59% beban sebelum taper. Rencana mengisi 80–100% batasnya, jadi turunnya 41–53% (Bosquet 2007, Wang 2023: 41–60%)'),
 ('evt.peak_weeks', '2', 'FR-EVT-04 lama fase puncak dalam minggu (T3), penilaian sendiri, disetujui pemilik 2026-12-25'),
 ('evt.weekly_load_ratio', '1.0', 'BR-EVT-04 siap = beban seminggu dibagi beban event (T3), penilaian sendiri, disetujui pemilik 2026-12-25'),
 ('evt.pace', '{"road_kmh":20,"mtb_kmh":12,"climb_m_per_h":600}',
  'FR-EVT-02 perkiraan lama event (T3), penilaian sendiri, disetujui pemilik 2026-12-25: kecepatan bila kebiasaannya belum ada; tanjakan menambah 1 jam per climb_m_per_h meter'),
 ('evt.mini_taper', '{"days":2,"max_min":45}', 'BR-EVT-02 hari ringan sebelum event dan menit maksimalnya (T3), disetujui pemilik 2026-12-25; 45 menit = Endurance terpendek'),
 ('evt.pacing_share', '0.2', 'FR-EVT-05 bagian rute untuk awal dan akhir (T3), penilaian sendiri, disetujui pemilik 2026-12-25'),
 ('evt.carb_load', '{"standar":{"above_min":120,"extra_portions":2},"terlatih":{"above_min":90,"g_per_kg":[10,12],"hours":[36,48]}}',
  'BR-EVT-06 (T3), disetujui pemilik 2026-12-25. Terlatih: pedoman 2016 yang dikutip GSSI SSE 1000; Standar: penilaian sendiri')
on conflict (key) do update set value = excluded.value, description = excluded.description;

update config_value set value = value || '{"event_ratio":0.9}',
  description = description || '; event_ratio: jarak ride dibagi jarak event supaya event dihitung selesai (T3), disetujui pemilik 2026-12-25'
 where key = 'gam.badge';
