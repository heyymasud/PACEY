-- 005b_intervals.sql — kebutuhan Sprint 1: zona HR dari intervals.icu (FR-DAT-04) & penanda impor riwayat (FR-DAT-03).
alter table connection
  add column hr_zones int[] not null default '{}',   -- batas atas tiap zona (sport settings Ride), bpm
  add column max_hr int,
  add column history_imported_at timestamptz;
insert into config_value (key, value, description) values
 ('hr.max_sample_gap_s', '10', 'FR-DAT-05 jeda antar titik rekaman di atas ini dianggap perekaman berhenti (angka awal)');
