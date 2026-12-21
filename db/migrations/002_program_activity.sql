-- 002_program_activity.sql — program, aktivitas, penilaian, wellness, keselamatan (R0)
create table program_week (
  id            bigint generated always as identity primary key,
  user_id       text not null references "user"(id) on delete cascade,
  week_start    date not null check (extract(isodow from week_start) = 1),            -- Senin
  phase         text not null check (phase in ('kalibrasi','fondasi','bangun','puncak','taper')), -- BR-PRG-11, BR-EVT-03
  cycle_no      int  not null default 1,
  week_in_cycle int  check (week_in_cycle between 1 and 4),                            -- BR-PRG-04: 4 = minggu pemulihan
  explanation   text not null,                                                         -- FR-PRG-04
  source        text not null check (source in ('ai','fallback')),
  created_at    timestamptz not null default now(),
  unique (user_id, week_start),
  check ((phase = 'kalibrasi') = (week_in_cycle is null))                              -- BR-PRG-16
);

create table weekly_report (                                                           -- UF-05, BR-NTF-01
  id         bigint generated always as identity primary key,
  user_id    text not null references "user"(id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),
  content    jsonb not null,
  source     text not null check (source in ('ai','fallback')),
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create table session (
  id              bigint generated always as identity primary key,
  program_week_id bigint not null references program_week(id) on delete cascade,
  user_id         text not null references "user"(id) on delete cascade,
  date            date not null,
  kind            text not null check (kind in ('istirahat','pemulihan','endurance','ride_panjang','tempo','interval')), -- FR-PRG-02
  category        text not null check (category in ('istirahat','santai','berat')),
  duration_min    int  not null check (duration_min between 0 and 600),
  zone_target     int  check (zone_target between 1 and 5),
  blocks          jsonb not null default '[]',
  status          text not null default 'terjadwal'
                  check (status in ('terjadwal','digeser','diganti','terlewat','selesai','dibatalkan')),
  original_date   date,
  replaces_session_id bigint references session(id) on delete set null,               -- § 6.3 (ganti / override)
  explanation     text not null,
  changed_by      text not null default 'sistem' check (changed_by in ('sistem','pengguna','ai')),
  updated_at      timestamptz not null default now(),
  check ((kind = 'istirahat') = (category = 'istirahat')),
  check ((kind in ('tempo','interval')) = (category = 'berat'))
  -- BR-PRG-01/02/09 divalidasi di server/rules/program.ts (lintas baris), bukan constraint DB
);
create index session_user_date on session (user_id, date);

create table activity (
  id             bigint generated always as identity primary key,
  user_id        text not null references "user"(id) on delete cascade,
  intervals_id   text not null,
  source         text,                                                                  -- NFR-MNT-01
  device_name    text,
  start_at       timestamptz not null,
  date_local     date not null,                                                         -- BR-PRG-15
  type           text not null,
  is_cycling     boolean not null,
  ride_kind      text check (ride_kind in ('road','mtb','gravel','lainnya')),
  moving_time_s  int not null default 0,                                                -- BR-INS-01
  distance_m     numeric,
  elevation_m    numeric,
  load           numeric,                                                               -- BR-DAT-04 (dari intervals.icu)
  avg_speed_ms   numeric,
  hr_summary     jsonb,                                                                 -- tanpa stream mentah
  hr_quality     text check (hr_quality in ('ok','rusak','tidak_ada')),                -- FR-DAT-05
  heat_index_c   numeric(4,1),                                                          -- BR-INS-04
  rpe            text check (rpe in ('ringan','pas','berat','sangat_berat')),          -- FR-INS-04
  processed_at   timestamptz,
  unique (user_id, intervals_id)                                                        -- EC-DAT-04
);
create index activity_user_date on activity (user_id, date_local);

create table session_assessment (                                                      -- FR-DAT-09
  id             bigint generated always as identity primary key,
  user_id        text not null references "user"(id) on delete cascade,
  session_id     bigint not null unique references session(id) on delete cascade,
  activity_id    bigint not null unique references activity(id) on delete cascade,
  label          text not null check (label in ('sesuai','sebagian','belum_sesuai')),  -- BR-INS-02
  duration_ratio numeric(5,3) not null,
  zone_ratio     numeric(5,3),
  flags          text[] not null default '{}',   -- hr_rusak, tanpa_hr, mtb_pergelangan, panas, lonjakan_ditoleransi
  computed       jsonb not null,
  rules_version  text not null,
  created_at     timestamptz not null default now()
);

create table insight (
  id          bigint generated always as identity primary key,
  user_id     text not null references "user"(id) on delete cascade,
  activity_id bigint not null unique references activity(id) on delete cascade,
  sections    jsonb not null,                                                           -- FR-INS-02
  status      text not null check (status in ('pending','ai_ok','fallback')),          -- NFR-REL-02
  model       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table wellness (
  user_id    text not null references "user"(id) on delete cascade,
  date       date not null,
  sleep_s    int,
  resting_hr int,
  weight_kg  numeric(5,1),
  ctl        numeric(6,2),                                                              -- BR-DAT-04
  atl        numeric(6,2),
  feeling    text check (feeling in ('segar','biasa','pegal','sakit')),                -- FR-DSB-05
  fetched_at timestamptz,
  primary key (user_id, date)
);

create table safety_alert (
  id          bigint generated always as identity primary key,
  user_id     text not null references "user"(id) on delete cascade,
  date        date not null,
  level       text not null check (level in ('kuning','oranye','merah')),              -- BR-SAF-01…03
  signals     text[] not null default '{}',
  overridden  boolean not null default false,
  created_at  timestamptz not null default now(),
  resolved_at timestamptz,
  check (not (level = 'merah' and overridden))                                         -- BR-SAF-04: merah tidak dapat diabaikan
);

create table pause (
  id         bigint generated always as identity primary key,
  user_id    text not null references "user"(id) on delete cascade,
  reason     text not null,
  started_at timestamptz not null default now(),
  ended_at   timestamptz
);
create unique index pause_one_open on pause (user_id) where ended_at is null;        -- maks 1 jeda aktif

create table api_usage (
  user_id text not null references "user"(id) on delete cascade,
  date    date not null,
  count   int  not null default 0,
  primary key (user_id, date)
);
