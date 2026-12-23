-- 005i_fuel_groups.sql — EJ Sport dan kelompok makanan / minuman / gel & bar (keputusan pemilik 2026-12-23).
-- Sumber angka: docs/shared/requirement/fuel-items.md.
alter table fuel_item drop constraint fuel_item_kind_check;
alter table fuel_item no force row level security; -- hanya di dalam transaksi migrasi ini, lihat 005e
update fuel_item set kind = 'minuman' where owner_user_id is null and source_ref in ('8997035563414','8997035120020','8998866203531','8992752112013','8997009510123');
-- Sisanya Fitbar dan item pengguna dari sebelum kelompok bisa dipilih (jenisnya tidak tercatat).
update fuel_item set kind = 'gel_bar' where kind = 'produk';
insert into fuel_item (name, kind, carb_g_per_portion, portion_desc, tags, source, source_ref) values
 ('EJ Sport gel', 'gel_bar', 30.0, '1 saset (50 ml)', '{saat_ride}', 'label', '8993058307806');
alter table fuel_item force row level security;
alter table fuel_item add constraint fuel_item_kind_check check (kind in ('makanan','minuman','gel_bar'));
