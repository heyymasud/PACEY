"use client";

import { CircleCheck, CirclePause, type LucideIcon, ShieldCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { showToast, useAction, useLoad } from "@/shared/lib";
import { ActionSheet, ConfirmDialog, ListGroup, ListRow, ListSkeleton, LoadError, StaleNotice } from "@/shared/ui";
import { type AccountStatus, type AdminUser, fetchUsers, setUserStatus } from "../api/admin-api";
import { type T, useT } from "@/shared/i18n";

const STATUS: Record<AccountStatus, { icon: LucideIcon; label: string }> = {
  aktif: { icon: CircleCheck, label: "Aktif" },
  nonaktif: { icon: CirclePause, label: "Nonaktif" },
  dihapus: { icon: Trash2, label: "Sedang dihapus" },
};
const formatJoined = (t: T, iso: string) => new Intl.DateTimeFormat(t.locale, { dateStyle: "medium" }).format(new Date(iso));

/** Email, tanggal bergabung, dan status saja (FR-ADM-02, BR-ADM-02). Menekan satu orang membuka pilihannya. */
export function UserList() {
  const t = useT();
  const { data: users, error, stale, refresh, retry } = useLoad(fetchUsers);
  const [picked, setPicked] = useState<AdminUser | null>(null);
  const [open, setOpen] = useState<"aksi" | "nonaktif" | null>(null);
  const activate = useAction(async (user: AdminUser) => {
    await setUserStatus(user.id, "aktif");
    await refresh();
    return t("{email} aktif lagi.", { email: user.email });
  });
  if (!users) return error ? <LoadError message={error.message} onRetry={retry} /> : <ListSkeleton rows={4} />;
  const close = () => setOpen(null);
  return (
    <div className="flex flex-col gap-5">
      {stale > 0 && <StaleNotice failures={stale} onRefresh={refresh} />}
      <ListGroup title={t("Pengguna")}>
        {users.map((user) => (
          <ListRow
            key={user.id} icon={user.isAdmin ? ShieldCheck : STATUS[user.status].icon} label={user.email}
            detail={`${t(STATUS[user.status].label)}${user.isAdmin ? t(", admin") : ""}. ${t("Bergabung {joined}", { joined: formatJoined(t, user.joinedAt) })}`}
            onClick={user.isAdmin || user.status === "dihapus" ? undefined : () => { setPicked(user); setOpen("aksi"); }}
          />
        ))}
      </ListGroup>
      {users.every((user) => user.isAdmin) && <p className="text-base text-muted">{t("Belum ada pengguna lain.")}</p>}
      {picked && (
        <>
          <ActionSheet
            open={open === "aksi"} onClose={close} title={picked.email} subtitle={t(STATUS[picked.status].label)}
            actions={[picked.status === "aktif"
              ? { icon: CirclePause, label: t("Nonaktifkan"), detail: t("Tidak bisa masuk; datanya tetap tersimpan"), tone: "bahaya", onSelect: () => setOpen("nonaktif") }
              : { icon: CircleCheck, label: t("Aktifkan"), detail: t("Bisa masuk lagi seperti biasa"), onSelect: () => void activate.run(picked) }]}
          />
          <ConfirmDialog
            open={open === "nonaktif"} onClose={close} title={t("Nonaktifkan akun ini?")} confirmLabel={t("Nonaktifkan")} pendingLabel={t("Menonaktifkan…")} variant="bahaya"
            onConfirm={async () => {
              await setUserStatus(picked.id, "nonaktif");
              await refresh();
              close();
              showToast(t("{email} dinonaktifkan.", { email: picked.email }));
            }}
          >
            <p>{t("{email} langsung keluar dan tidak bisa masuk. Pengambilan datanya berhenti; datanya tetap tersimpan.", { email: picked.email })}</p>
          </ConfirmDialog>
        </>
      )}
    </div>
  );
}
