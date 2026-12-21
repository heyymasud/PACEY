-- 004_rls.sql — isolasi data per pengguna (NFR-SEC-02, BR-ADM-02)
-- Setiap request/job membuka transaksi dan menjalankan:
--   select set_config('app.user_id', $1, true);
create or replace function app_uid() returns text language sql stable as
$$ select nullif(current_setting('app.user_id', true), '') $$;

do $$
declare t text;
begin
  foreach t in array array[
    'athlete','profile','schedule_day','device','connection','screening','goal',
    'program_week','weekly_report','session','activity','session_assessment','insight','wellness',
    'safety_alert','pause','api_usage','chat_message','action_card','memory','rating',
    'fuel_stock','notification','push_subscription','ai_call'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format('create policy own_rows on %I using (user_id = app_uid()) with check (user_id = app_uid())', t);
  end loop;
end $$;

-- fuel_item: daftar terkurasi terbaca semua; item pengguna hanya pemiliknya
alter table fuel_item enable row level security;
alter table fuel_item force row level security;
create policy read_fuel on fuel_item for select using (owner_user_id is null or owner_user_id = app_uid());
create policy write_own_fuel on fuel_item for all
  using (owner_user_id = app_uid()) with check (owner_user_id = app_uid());

-- Hak role aplikasi. Hak default (000_roles) sudah memberi CRUD ke app_rls & app_system untuk tabel baru.
-- Persempit untuk app_rls:
revoke insert, update, delete on config_value, wilayah from app_rls;                  -- hanya app_owner (psql via SSH tunnel)
revoke all on "user", auth_session, account, verification from app_rls;                    -- tabel better-auth: hanya pool app_owner
revoke all on "user", auth_session, account, verification from app_system;
grant select (id, email) on "user" to app_system;                                     -- untuk admin_list_users() (R1)
-- Skema antrean pg-boss (dibuat oleh app_owner saat worker pertama start):
--   grant usage on schema pgboss to app_rls, app_system;
--   grant select, insert, update, delete on all tables in schema pgboss to app_rls, app_system;
--   alter default privileges for role app_owner in schema pgboss grant select, insert, update, delete on tables to app_rls, app_system;
-- dijalankan oleh scripts/migrate.ts setelah pg-boss membuat skemanya (langkah 4 urutan setup).
