#!/bin/sh
# Init database pertama kali: jalankan 000_roles.sql (superuser) lalu isi kata sandi role dari env.
set -e
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /migrations/000_roles.sql
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<SQL
alter role app_owner password '$APP_OWNER_PASSWORD';
alter role app_rls password '$APP_RLS_PASSWORD';
alter role app_system password '$APP_SYSTEM_PASSWORD';
SQL
