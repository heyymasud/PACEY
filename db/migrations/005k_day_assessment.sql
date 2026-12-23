-- 005k_day_assessment.sql — satu penilaian per sesi dari semua ride di harinya (BR-PRG-15, keputusan pemilik 2026-12-23).
alter table activity add column session_id bigint;                                      -- null = ride bebas
alter table activity add constraint activity_session_id_fkey foreign key (session_id, user_id) references session(id, user_id) on delete set null (session_id);
create index activity_session on activity (session_id) where session_id is not null;
alter table activity add column elapsed_time_s int;                                     -- dengan berhenti; untuk jeda antar ride

alter table session_assessment drop column activity_id;

insert into config_value (key, value, description) values
 ('ins.overload_ratio',    '1.3', 'EC-INS-01 ingatkan bila beban hari itu >= rasio ini dari rencana (T3)'),
 ('ins.notify_max_age_days', '7', 'Push analisa hanya untuk ride yang tidak lebih tua dari ini, sepanjang jendela rekonsiliasi');

-- Ride di hari sesi yang sudah diproses sebelum penilaian ada: diproses lagi oleh rekonsiliasi (7 hari terakhir). FORCE RLS dilonggarkan hanya di transaksi ini, lihat 005e.
alter table activity no force row level security;
alter table session no force row level security;
update activity a set processed_at = null where a.is_cycling and exists (
  select 1 from session s where s.user_id = a.user_id and s.date = a.date_local and s.category <> 'istirahat' and s.status in ('terjadwal', 'digeser'));
alter table activity force row level security;
alter table session force row level security;
