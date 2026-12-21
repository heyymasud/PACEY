-- 001_core.sql — tabel inti profil & koneksi (R0); ekstensi pgcrypto dibuat di 000_roles.sql

create table athlete (
  user_id         text primary key references "user"(id) on delete cascade,
  role            text not null default 'atlet' check (role in ('atlet','admin')),
  language        text not null default 'id' check (language in ('id','en')),          -- FR-ONB-02
  tone            text not null default 'santai' check (tone in ('santai','formal','tegas')), -- FR-CHT-08
  timezone        text not null default 'Asia/Jakarta',                                 -- BR-NTF-03
  status          text not null default 'aktif' check (status in ('aktif','dihapus')),
  onboarding_step int  not null default 1,                                              -- FR-ONB-11
  locked_reason   text check (locked_reason in ('skrining','bendera_merah')),          -- BR-PRG-12
  locked_at       timestamptz,
  fuel_level      text not null default 'standar' check (fuel_level in ('standar','terlatih')), -- BR-FUE-01/02
  created_at      timestamptz not null default now(),
  deleted_at      timestamptz,
  check ((locked_reason is null) = (locked_at is null))
);

create table wilayah (
  adm4_code text primary key,
  kelurahan text not null,
  kecamatan text not null,
  kabkota   text not null,
  provinsi  text not null,
  timezone  text not null check (timezone in ('Asia/Jakarta','Asia/Makassar','Asia/Jayapura'))
);

create table profile (
  user_id           text primary key references "user"(id) on delete cascade,
  birth_year        int check (birth_year between 1920 and 2100),
  sex               text check (sex in ('pria','wanita')),
  weight_kg         numeric(5,1) check (weight_kg between 20 and 300),
  height_cm         numeric(5,1) check (height_cm between 100 and 250),
  city              text,
  adm4_code         text references wilayah(adm4_code),
  bikes             text[] not null default '{}',
  allergies         text[] not null default '{}',
  vegetarian        boolean not null default false,
  food_restrictions text[] not null default '{}',
  long_ride_weekday int check (long_ride_weekday between 0 and 6),                      -- BR-PRG-10
  ride_time         time                                                                -- FR-ONB-08
);

create table schedule_day (
  user_id     text not null references "user"(id) on delete cascade,
  weekday     int  not null check (weekday between 0 and 6),                            -- 0 = Senin
  available   boolean not null default false,
  max_minutes int  not null default 0 check (max_minutes between 0 and 600),            -- BR-PRG-09
  primary key (user_id, weekday),
  check (available or max_minutes = 0)
);

create table device (
  user_id     text primary key references "user"(id) on delete cascade,
  device_name text,
  hr_sensor   text not null default 'pergelangan'
              check (hr_sensor in ('pergelangan','chest_strap','armband'))             -- FR-ONB-04, BR-INS-05
);

create table connection (
  user_id              text primary key references "user"(id) on delete cascade,
  method               text check (method in ('oauth','api_key')),
  intervals_athlete_id text unique,
  token_enc            bytea,                                                           -- NFR-SEC-01 (AES-256-GCM)
  scopes               text[] not null default '{}',
  status               text not null default 'belum' check (status in ('belum','terhubung','terputus')),
  poll_fallback        boolean not null default false,                                  -- BR-DAT-01 (webhook gagal)
  last_webhook_at      timestamptz,
  last_manual_sync_at  timestamptz,                                                     -- FR-DAT-10 (maks 1× / 5 menit)
  connected_at         timestamptz,
  last_sync_at         timestamptz
);

create table screening (
  id                    bigint generated always as identity primary key,
  user_id               text not null references "user"(id) on delete cascade,
  questionnaire_version text not null,
  answers               jsonb not null,
  result                text not null check (result in ('aman','berisiko')),           -- BR-SAF-08
  has_medical_condition boolean not null default false,                                -- BR-FUE-06
  doctor_cleared_at     timestamptz,
  created_at            timestamptz not null default now()
);

create table goal (
  user_id        text primary key references "user"(id) on delete cascade,
  primary_goal   text not null check (primary_goal in ('performa','bugar','turun_berat','event')),
  secondary_goal text check (secondary_goal in ('performa','bugar','turun_berat','event')),
  main_event_id  bigint,                                                                -- FK ditambah di 006 (R1)
  check (secondary_goal is null or secondary_goal <> primary_goal)                     -- FR-ONB-07
);

create table config_value (
  key         text primary key,
  value       jsonb not null,
  description text not null,
  updated_at  timestamptz not null default now()
);
