"use client";

import { CircleCheck, CirclePause, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLoad, useSubmit } from "@/shared/lib";
import { Button, ConfirmAction, LoadError, Panel, StaleNotice } from "@/shared/ui";
import { type AccountStatus, type AdminUser, fetchUsers, setUserStatus } from "../api/admin-api";

const STATUS: Record<AccountStatus, { icon: typeof CircleCheck; label: string }> = {
  aktif: { icon: CircleCheck, label: "Aktif" },
  nonaktif: { icon: CirclePause, label: "Nonaktif" },
  dihapus: { icon: Trash2, label: "Sedang dihapus" },
};
const formatJoined = (iso: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(iso));

function Reactivate({ user, onChanged }: { user: AdminUser; onChanged: () => Promise<unknown> }) {
  const { pending, submit, message } = useSubmit(async () => { await setUserStatus(user.id, "aktif"); await onChanged(); });
  return (
    <>
      <Button variant="teks" aria-label={`Aktifkan ${user.email}`} onClick={submit} pendingLabel={pending && "Mengaktifkan…"}>Aktifkan</Button>
      {message && <p role="alert" className="text-base text-danger">{message}</p>}
    </>
  );
}

function UserRow({ user, onChanged }: { user: AdminUser; onChanged: () => Promise<unknown> }) {
  const { icon: Icon, label } = STATUS[user.status];
  const rowRef = useRef<HTMLLIElement>(null);
  const shownStatus = useRef(user.status);
  // Tombolnya berganti bersama statusnya: fokus pindah ke barisnya, yang membacakan status baru.
  useEffect(() => {
    if (shownStatus.current !== user.status && document.activeElement === document.body) rowRef.current?.focus();
    shownStatus.current = user.status;
  }, [user.status]);
  return (
    <li ref={rowRef} tabIndex={-1} className="border-t border-rule py-4 wrap-anywhere outline-none first:border-t-0">
      <p className="text-lg leading-tight font-bold">{user.email}</p>
      <p className="mt-1 text-base text-muted">Bergabung {formatJoined(user.joinedAt)}{user.isAdmin && ", admin"}</p>
      <p className="mt-1 text-base font-semibold"><Icon aria-hidden size={20} className="mr-1.5 inline align-text-bottom" />{label}</p>
      {!user.isAdmin && user.status === "nonaktif" && <Reactivate user={user} onChanged={onChanged} />}
      {!user.isAdmin && user.status === "aktif" && (
        <div className="mt-1"><ConfirmAction label="Nonaktifkan" accessibleLabel={`Nonaktifkan ${user.email}`} confirmLabel="Nonaktifkan" pendingLabel="Menonaktifkan…" onConfirm={async () => { await setUserStatus(user.id, "nonaktif"); await onChanged(); }}>
          <p>{user.email} langsung keluar dan tidak bisa masuk. Pengambilan datanya berhenti; datanya tetap tersimpan.</p>
        </ConfirmAction></div>
      )}
    </li>
  );
}

/** Email, tanggal bergabung, dan status saja (FR-ADM-02, BR-ADM-02). */
export function UserList() {
  const { data: users, error, stale, refresh, retry } = useLoad(fetchUsers);
  if (!users) return error ? <LoadError message={error.message} onRetry={retry} /> : <div role="status" aria-label="Memuat" className="h-48 surface" />;
  return (
    <Panel title="Pengguna">
      {stale > 0 && <StaleNotice failures={stale} onRefresh={refresh} />}
      <ul>{users.map((user) => <UserRow key={user.id} user={user} onChanged={refresh} />)}</ul>
      {users.every((user) => user.isAdmin) && <p className="border-t border-rule pt-4 text-lg">Belum ada pengguna lain.</p>}
    </Panel>
  );
}
