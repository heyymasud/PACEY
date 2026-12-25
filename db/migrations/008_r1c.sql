-- 008_r1c.sql — XP, avatar, misi, dan lencana (R1-C). Isinya disamakan dengan riwayat oleh server/progress.
create table xp_ledger (                                                                  -- FR-GAM-01; kunci utamanya membuat hitung ulang idempoten (FR-GAM-06)
  user_id     text not null references "user"(id) on delete cascade,
  source_type text not null check (source_type in ('sesi','istirahat','ride_bebas','checkin','minggu_penuh','misi','lencana')),
  source_id   text not null,                                                              -- id sesi, tanggal, Senin minggunya, minggu:jenis misi, atau kunci lencana. ride_bebas memakai tanggal: maks 1 per hari (BR-GAM-02)
  xp          int  not null check (xp >= 0),
  date_local  date not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, source_type, source_id)
);

create table avatar_state (
  user_id         text primary key references "user"(id) on delete cascade,
  gender          text check (gender in ('pria','wanita')),                               -- null = ikut profil
  tier            int not null default 1 check (tier between 1 and 6),                    -- BR-GAM-04: hanya pernah dinaikkan
  seen_tier       int not null default 1,                                                 -- tier terakhir yang perayaannya sudah dilihat (UF-14)
  tier_reached_at timestamptz not null default now()
);

create table mission (                                                                    -- FR-GAM-03
  user_id      text not null references "user"(id) on delete cascade,
  week_start   date not null,
  kind         text not null check (kind in ('sesi','istirahat','ride_panjang','checkin','rasa_ride','jarak')),
  target       int  not null check (target > 0),                                          -- sesi, hari, menit, atau km menurut jenisnya
  status       text not null default 'aktif' check (status in ('aktif','selesai','gagal','dilewati')),
  completed_on date,
  primary key (user_id, week_start, kind)
);

create table badge (                                                                      -- FR-GAM-04
  user_id   text not null references "user"(id) on delete cascade,
  badge_key text not null,
  earned_on date not null,
  primary key (user_id, badge_key)
);

do $$
declare name text;
begin
  foreach name in array array['xp_ledger','avatar_state','mission','badge'] loop
    execute format('alter table %I enable row level security', name);
    execute format('alter table %I force row level security', name);
    execute format('create policy own_rows on %I using (user_id = app_uid()) with check (user_id = app_uid())', name);
  end loop;
end $$;

insert into config_value (key, value, description) values
 ('gam.xp', '{"sesuai":100,"sebagian":60,"belum_sesuai":30,"istirahat":30,"ride_bebas":20,"checkin":10,"minggu_penuh":150,"misi":75,"lencana":50}',
  'BR-GAM-01 angka awal (T3), proporsinya disetujui'),
 ('gam.tier_xp', '[1300,5000,12000,22000,36000]',
  'BR-GAM-05 ambang XP tier 2–6, angka awal sementara (T3), disetujui pemilik 2026-12-25; penilaian sendiri, bukan angka penelitian. Rencana 4 sesi: minggu sempurna 935 XP, minggu cukup (3 dari 4 sesi) 540 XP, tengahnya ±700 XP: tier 2 ±2 minggu, tier 6 ±51 minggu. Ditinjau dengan data R0 (UJ-04)'),
 ('gam.badge', '{"ride_km":50,"climb_m":300,"total_km":1000,"weeks":[4,12],"week_ok_ratio":0.7}',
  'FR-GAM-04 syarat lencana (T3), disetujui pemilik 2026-12-25; week_ok_ratio: bagian sesi yang dijalani supaya minggunya konsisten, sama dengan target G1'),
 ('gam.mission', '{"checkin_days":5,"km_ratio":0.9,"km_min":10}',
  'FR-GAM-03 misi bonus (T3); km_ratio: bagian jarak yang biasanya tercapai di ride terpanjang minggu itu (BR-GAM-07)'),
 ('gam.away_days', '14', 'AC-GAM-03 lama tidak gowes sebelum penurunan kebugaran dijelaskan (T3)')
on conflict (key) do update set value = excluded.value, description = excluded.description;
