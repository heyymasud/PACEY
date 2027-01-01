"use client";

import type { ReactNode } from "react";
import { Bike, CircleCheck, Droplet, GlassWater, type LucideIcon, Utensils } from "lucide-react";
import { useT } from "@/shared/i18n";
import { formatAmount } from "../lib/format";
import { drinkNote, drinkSip, preRideText, routeStops, waterSip } from "../lib/timeline-texts";
import type { SessionFueling } from "../model/types";

function Step({ icon: Icon, isMain = false, children }: { icon: LucideIcon; /** Berhenti makan: yang dicari mata di jalan. */ isMain?: boolean; children: ReactNode }) {
  return (
    <li className="group relative flex gap-3.5 pb-6 last:pb-0">
      <span aria-hidden className="absolute top-10 bottom-0 left-5 w-0.5 -translate-x-1/2 bg-edge group-last:hidden forced-colors:bg-[CanvasText]" />
      <span aria-hidden className={`relative grid size-10 shrink-0 place-items-center rounded-full ${isMain ? "accent-fill" : "well"}`}><Icon size={20} strokeWidth={2.2} /></span>
      <div className="min-w-0 flex-1 pt-1.5 wrap-anywhere">{children}</div>
    </li>
  );
}

const Sip = ({ every, what }: { every: string; what: string }) => <><p className="type-value leading-none">{every}</p><p className="mt-1 type-heading">{what}</p></>;

/** Makan dan minum berurutan waktu, dari sebelum berangkat sampai selesai (FR-FUE-01/02). Semua angka dari server. Tanpa jam berangkat: cuaca bisa sedang melarangnya. */
export function FuelTimeline({ fueling: { plan, preRide }, durationMin, stationsKm }: { fueling: SessionFueling; durationMin: number; /** Rute event: km di depan menit, dengan water station di garis yang sama. */ stationsKm?: number[] }) {
  const t = useT();
  const stops = plan.carbs?.stops ?? [];
  const drink = plan.carbs?.drink;
  return (
    <ol>
      <Step icon={Utensils}>
        <p className="text-lg font-bold">{t("Sebelum berangkat")}</p>
        <p className="max-w-prose text-lg">{preRideText(t, preRide)}</p>
      </Step>
      <Step icon={Bike}><p className="text-lg font-bold">{t("Mulai gowes")}</p></Step>
      {drink && <Step icon={GlassWater}><Sip {...drinkSip(t, drink)} /></Step>}
      <Step icon={Droplet}>
        <Sip {...waterSip(t, plan)} />
        <p className="mt-1 max-w-prose text-lg">{drinkNote(t, plan)}</p>
        {plan.drink.mlPerHour && <p className="mt-1 text-base text-muted">{t("Rentang ml adalah perkiraan dari panduan ACSM untuk pelari.")}</p>}
      </Step>
      {stationsKm && routeStops(stops, stationsKm).map(({ km, stop }) => (
        <Step key={stop ? `makan-${stop.minute}` : `air-${km}`} icon={stop ? Utensils : GlassWater} isMain={stop !== null}>
          <p className="flex flex-wrap items-baseline gap-x-3"><span className={stop ? "type-value leading-none" : "text-lg font-bold"}>{t("Km {km}", { km: km.toLocaleString(t.locale) })}</span>{stop && <span className="text-base text-muted">{t("sekitar menit {minute}", { minute: stop.minute })}</span>}</p>
          <p className={stop ? "mt-1 type-heading" : "text-lg"}>{stop ? `${stop.name}, ${formatAmount(t, stop)}` : t("Water station: isi botol")}</p>
        </Step>
      ))}
      {!stationsKm && stops.map(({ minute, km, name, ...portion }) => (
        <Step key={minute} icon={Utensils} isMain>
          <p className="flex flex-wrap items-baseline gap-x-3"><span className="type-value leading-none">{t("Menit {minute}", { minute })}</span>{km !== null && <span className="text-base text-muted">{t("sekitar km {km}", { km })}</span>}</p>
          <p className="mt-1 type-heading">{name}, {formatAmount(t, portion)}</p>
        </Step>
      ))}
      <Step icon={CircleCheck}><p className="text-lg font-bold">{t("Selesai di menit {durationMin}", { durationMin })}</p></Step>
    </ol>
  );
}
