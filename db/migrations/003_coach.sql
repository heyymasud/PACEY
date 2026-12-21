-- 003_coach.sql — chat, kartu aksi, memori, rating, fueling, notifikasi, AI log (R0)
create table chat_message (
  id                  bigint generated always as identity primary key,
  user_id             text not null references "user"(id) on delete cascade,
  role                text not null check (role in ('user','assistant')),
  content             text not null,
  context_activity_id bigint references activity(id) on delete set null,             -- FR-INS-05
  model               text,
  created_at          timestamptz not null default now(),
  summarized_at       timestamptz                                                       -- BR-ADM-04
);
create index chat_user_time on chat_message (user_id, created_at desc);

create table action_card (
  id              bigint generated always as identity primary key,
  user_id         text not null references "user"(id) on delete cascade,
  chat_message_id bigint references chat_message(id) on delete set null,
  kind            text not null check (kind in ('geser','ganti','jeda','lanjut','cedera','cuaca','zona','level_fueling','event')),
  payload         jsonb not null,
  status          text not null default 'pending'
                  check (status in ('pending','accepted','rejected','invalid','expired')),
  validation      jsonb,                                                                -- hasil mesin aturan, BR-PRG-14
  created_at      timestamptz not null default now(),
  decided_at      timestamptz
);

create table memory (
  id         bigint generated always as identity primary key,
  user_id    text not null references "user"(id) on delete cascade,
  category   text not null check (category in ('cedera','preferensi','jadwal','event','sepeda_perangkat','ringkasan')), -- PRD § 8.10
  content    text not null,
  source     text not null check (source in ('chat','insight')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
-- BR-CHT-05: coach hanya membaca view ini
create view memory_active with (security_invoker = true) as
  select * from memory where deleted_at is null;

create table rating (
  id          bigint generated always as identity primary key,
  user_id     text not null references "user"(id) on delete cascade,
  target_type text not null check (target_type in ('insight','chat_message')),
  target_id   bigint not null,
  value       text not null check (value in ('up','down')),                            -- FR-QLT-01
  reason      text check (reason in ('tidak_akurat','tidak_relevan','tidak_aman','lainnya')),
  note        text,
  created_at  timestamptz not null default now(),
  unique (user_id, target_type, target_id),
  check (value = 'down' or reason is null)
);

create table fuel_item (
  id                 bigint generated always as identity primary key,
  owner_user_id      text references "user"(id) on delete cascade,                     -- null = daftar terkurasi
  name               text not null,
  kind               text not null check (kind in ('makanan','produk')),
  carb_g_per_portion numeric(5,1) not null check (carb_g_per_portion >= 0),           -- BR-FUE-03
  portion_desc       text not null,
  tags               text[] not null default '{}',
  source             text not null check (source in ('tkpi','label','pengguna')),
  check ((owner_user_id is null) = (source <> 'pengguna'))
);

create table fuel_stock (
  user_id      text not null references "user"(id) on delete cascade,
  fuel_item_id bigint not null references fuel_item(id) on delete cascade,
  primary key (user_id, fuel_item_id)
);

create table weather_snapshot (
  adm4_code  text primary key references wilayah(adm4_code),
  lat        numeric(8,5),
  lon        numeric(8,5),
  forecast   jsonb not null,
  fetched_at timestamptz not null
);

create table aqi_snapshot (
  geo_key    text primary key,                                                          -- "lat2,lon2"
  hourly     jsonb not null,
  fetched_at timestamptz not null
);

create table notification (
  id          bigint generated always as identity primary key,
  user_id     text not null references "user"(id) on delete cascade,
  kind        text not null,
  title       text not null,
  body        text not null,
  url         text,
  push_status text not null default 'tidak_ada' check (push_status in ('tidak_ada','terkirim','gagal')),
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);

create table push_subscription (
  id         bigint generated always as identity primary key,
  user_id    text not null references "user"(id) on delete cascade,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now()
);

create table ai_call (
  id            bigint generated always as identity primary key,
  user_id       text references "user"(id) on delete set null,
  task          text not null check (task in ('program','insight','chat','summary')),
  model         text not null,
  input_tokens  int,
  output_tokens int,
  latency_ms    int,
  status        text not null check (status in ('ok','invalid','error')),
  created_at    timestamptz not null default now()
);
