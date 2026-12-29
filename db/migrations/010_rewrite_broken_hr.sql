-- 010_rewrite_broken_hr.sql — ulasan AI untuk ride yang rekaman detaknya rusak ditulis ulang sekali (BR-INS-06; keputusan pemilik 2026-12-29).
-- Antreannya diisi rekonsiliasi malam atau saat ride berikutnya masuk. Sampai selesai, kalimat mesin aturan yang tampil.
alter table insight no force row level security; -- hanya di dalam transaksi migrasi ini, lihat 005e
alter table activity no force row level security;
alter table device no force row level security;
update insight i set status = 'pending', updated_at = now()
from activity a left join device d on d.user_id = a.user_id
where a.id = i.activity_id and i.status = 'ai_ok' and a.is_cycling and a.hr_quality = 'rusak'
  and not (a.ride_kind in ('mtb', 'gravel') and coalesce(d.hr_sensor, 'pergelangan') = 'pergelangan'); -- BR-INS-05: ulasannya tidak berubah
alter table insight force row level security;
alter table activity force row level security;
alter table device force row level security;
