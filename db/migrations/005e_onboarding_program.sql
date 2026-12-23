-- 005e_onboarding_program.sql — S3-03 menyisipkan layar "program pertama" sebagai langkah 8 onboarding.
-- "Selesai" bergeser dari 9 ke 10: akun yang sudah selesai tidak mengulang onboarding; programnya disusun weekly.plan.
-- athlete memakai FORCE RLS, jadi app_owner pun tidak melihat baris tanpa app.user_id: dilonggarkan hanya di dalam transaksi migrasi ini.
alter table athlete no force row level security;
update athlete set onboarding_step = 10 where onboarding_step = 9;
alter table athlete force row level security;
