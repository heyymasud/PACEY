-- 000_roles.sql — role aplikasi (NFR-SEC-02). Kata sandi diisi dari .env saat setup.
create role app_owner login;
create role app_rls login;
create role app_system login bypassrls;
grant usage, create on schema public to app_owner;
grant usage on schema public to app_rls, app_system;
-- Ekstensi butuh superuser; pg-boss membuat skema `pgboss` sendiri sebagai app_owner → butuh CREATE di database (temuan S0-04)
create extension if not exists pgcrypto;
do $$ begin execute format('grant create on database %I to app_owner', current_database()); end $$;
-- Hak default: setiap tabel/sekuens yang dibuat app_owner (termasuk migrasi 006 di R1) otomatis dapat dipakai
alter default privileges for role app_owner in schema public
  grant select, insert, update, delete on tables to app_rls, app_system;
alter default privileges for role app_owner in schema public
  grant usage, select on sequences to app_rls, app_system;
