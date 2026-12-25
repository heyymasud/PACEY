-- 006_r1.sql — undangan, persetujuan privasi, admin, penghapusan akun (R1-A). Tabel gamifikasi, event, dan upload dibuat di sprint yang memakainya.
alter table athlete drop constraint athlete_status_check,
  add constraint athlete_status_check check (status in ('aktif','nonaktif','dihapus'));   -- nonaktif = oleh admin (BR-ADM-05)

create table invite (
  code       text primary key default encode(gen_random_bytes(16), 'hex'),
  created_by text not null references "user"(id) on delete cascade,
  used_by    text unique references "user"(id) on delete set null,
  created_at timestamptz not null default now(),
  used_at    timestamptz                                                                  -- terisi = habis, juga setelah akunnya dihapus (EC-ADM-01)
);
revoke all on invite from app_rls, app_system;                                            -- hanya pool app_owner

create table privacy_consent (
  id             bigint generated always as identity primary key,
  user_id        text not null references "user"(id) on delete cascade,
  policy_version text not null,
  consented_at   timestamptz not null default now(),                                      -- FR-ONB-14
  unique (user_id, policy_version)
);

create table account_deletion (
  user_id      text primary key,                                                          -- tanpa FK: baris tetap ada setelah pengguna dihapus
  requested_at timestamptz not null default now(),
  completed_at timestamptz                                                                -- BR-ADM-03: paling lama 30 hari
);

do $$
declare t text;
begin
  foreach t in array array['privacy_consent','account_deletion'] loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format('create policy own_rows on %I using (user_id = app_uid()) with check (user_id = app_uid())', t);
  end loop;
end $$;

grant delete on "user" to app_system;                                                     -- retention.daily menghapus akun (cascade)

-- BR-ADM-02: admin hanya melihat email, tanggal, dan status. app_owner bukan anggota app_system, jadi fungsinya milik app_owner
-- dan policy ini membuka baris athlete (baca saja) untuk role itu, yang di aplikasi hanya dipakai better-auth, undangan, dan status akun.
create policy owner_read on athlete for select to app_owner using (true);
create function admin_list_users()
returns table (user_id text, email text, created_at timestamptz, status text, role text)
language sql stable security definer set search_path = public, pg_temp as $$
  select u.id, u.email, a.created_at, a.status, a.role
  from "user" u join athlete a on a.user_id = u.id
  where exists (select 1 from athlete me where me.user_id = app_uid() and me.role = 'admin' and me.status = 'aktif')
  order by a.created_at desc
$$;
revoke all on function admin_list_users() from public;
grant execute on function admin_list_users() to app_rls;
