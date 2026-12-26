"use client";

import { Check, Circle, type LucideIcon, Minus, X } from "lucide-react";
import type { Mission } from "@/entities/progress";
import { type T, useT } from "@/shared/i18n";
import { Panel } from "@/shared/ui";

const ICONS: Record<Mission["status"], LucideIcon> = { aktif: Circle, selesai: Check, gagal: X, dilewati: Minus };

function describe(t: T, { kind, target }: Mission): string {
  switch (kind) {
    case "sesi": return t("Selesaikan {target} sesi", { target });
    case "istirahat": return t("Jalani {target} hari istirahat tanpa ride berat", { target });
    case "ride_panjang": return t("Selesaikan ride terpanjangmu, {target} menit", { target });
    case "checkin": return t("Check-in pagi {target} hari", { target });
    case "rasa_ride": return t("Isi rasa ride setelah setiap sesi");
    case "jarak": return t("Tempuh {target} km dalam satu ride", { target });
  }
}

/** Dilewati tidak punya target, jadi kalimatnya umum. */
function MissionRow({ mission, xp }: { mission: Mission; xp: number }) {
  const t = useT();
  const { kind, status, count, target } = mission;
  const Icon = ICONS[status];
  const state = {
    aktif: kind === "ride_panjang" ? t("Belum") : t("{count} dari {target}", { count, target }),
    selesai: t("Selesai"), gagal: t("Tidak tercapai"), dilewati: t("Dilewati, tidak dihitung gagal"),
  }[status];
  return (
    <li className="flex flex-wrap items-start gap-3 border-rule py-3 not-first:border-t first:pt-0 last:pb-0">
      <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-full ${status === "selesai" ? "accent-fill" : "well"}`}><Icon size={18} strokeWidth={2.6} /></span>
      <div className="min-w-[min(100%,9rem)] flex-1">
        <p className="text-lg font-semibold">{status === "dilewati" ? t("Misi dari sesi yang dibatalkan") : describe(t, mission)}</p>
        <p className="flex flex-wrap justify-between gap-x-4 text-sm text-muted"><span>{state}</span>{(status === "aktif" || status === "selesai") && <span className={status === "selesai" ? "font-semibold text-mark" : ""}>{t("+{xp} XP", { xp })}</span>}</p>
      </div>
    </li>
  );
}

/** Misi mingguan (FR-GAM-03); berhenti selama program berhenti. */
export function MissionList({ missions, xp, isStopped }: { missions: Mission[]; xp: number; isStopped: boolean }) {
  const t = useT();
  return (
    <Panel title={t("Misi minggu ini")}>
      {isStopped ? <p className="text-base">{t("Misi berhenti dulu selama program berhenti.")}</p>
        : missions.length === 0 ? <p className="text-base">{t("Belum ada misi. Misi baru datang bersama program minggu ini.")}</p>
          : <ul>{missions.map((mission) => <MissionRow key={mission.kind} mission={mission} xp={xp} />)}</ul>}
    </Panel>
  );
}
