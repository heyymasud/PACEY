-- 005n_weather_cause.sql — Sprint 6: sesi yang sudah diubah karena cuaca ditandai supaya tidak dipersingkat berulang.
alter table session drop constraint session_cause_check;
alter table session add constraint session_cause_check check (cause ~ '^(terlewat|keselamatan|cuaca|ride:[0-9]+)$');
