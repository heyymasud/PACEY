-- 005j_food_needs.sql — pantangan sebagai pilihan tetap, bukti per produk, dan koreksi item oleh pengguna (keputusan pemilik 2026-12-23).
-- Sumber bukti: docs/shared/requirement/fuel-items.md.
create table fuel_visibility (
  user_id      text not null references "user"(id) on delete cascade,
  fuel_item_id bigint not null references fuel_item(id) on delete cascade,
  hidden       boolean not null,
  checked_for  text[] not null default '{}',                                          -- pantangan yang labelnya sudah dicek pengguna; yang baru harus dicek lagi
  primary key (user_id, fuel_item_id)
);
alter table fuel_visibility enable row level security;
alter table fuel_visibility force row level security;
create policy own_rows on fuel_visibility using (user_id = app_uid())
  with check (user_id = app_uid() and exists (select 1 from fuel_item f where f.id = fuel_item_id));

-- FORCE RLS dilonggarkan hanya di dalam transaksi migrasi ini, lihat 005e.
alter table fuel_item no force row level security;
-- Halal: sertifikat BPJPH atas nama produsen.
update fuel_item set tags = tags || '{aman:halal}'::text[] where owner_user_id is null and source = 'label';
-- Tanpa kafein: komposisi lengkap terbaca di label dan tidak memuat kafein, kopi, teh, atau kakao.
update fuel_item set tags = tags || '{aman:kafein}'::text[] where owner_user_id is null and kind = 'minuman';
-- Nama lain bahan tunggal, supaya isian bebas "ketela" mengenali singkong.
update fuel_item f set tags = f.tags || s.names from (values
  ('ER0074', '{banana}'::text[]),
  ('MP0005', '{enau,"gula merah","gula jawa"}'),
  ('MP0010', '{honey}'),
  ('BP0008', '{ketela,"ubi kayu",kaspe,cassava}'),
  ('BP0011', '{ketela,"ubi jalar",telo}'),
  ('BP0112', '{potato}'),
  ('AP0001', '{padi,rice}')
) as s(ref, names) where f.owner_user_id is null and f.source_ref = s.ref;
alter table fuel_item force row level security;

alter table profile no force row level security;
update profile set food_restrictions = case when 'halal' = any(food_restrictions) then array_remove(food_restrictions, 'babi') else array_replace(food_restrictions, 'babi', 'halal') end
  where 'babi' = any(food_restrictions);
alter table profile force row level security;
