import { formatGrams, formatPortions, type SessionFueling } from "@/entities/fuel-item";
import { ROUTES } from "@/shared/config";
import { ButtonLink, LABEL_CLASS, Panel } from "@/shared/ui";
import { drinkText, preRideText } from "../lib/texts";
import { CARRY_HEADING_ID, CarryRow } from "./CarryRow";

type Carbs = NonNullable<SessionFueling["plan"]["carbs"]>;

function Stops({ stops }: { stops: Carbs["stops"] }) {
  return (
    <ol className="-mx-4 mt-4 border-t border-rule">
      {stops.map(({ minute, km, name, portions }) => (
        <li key={minute} className="flex flex-wrap items-baseline gap-x-4 border-b border-rule px-4 py-3">
          <span className="w-28 shrink-0">
            <span className="block font-data text-4xl leading-none font-bold">{minute}<span className="ml-1 text-lg font-semibold text-muted">menit</span></span>
            {km !== null && <span className="mt-1 block text-base text-muted">sekitar km {km}</span>}
          </span>
          <span className="min-w-40 flex-1 wrap-anywhere">
            <span className="block font-data text-2xl leading-tight font-semibold">{name}</span>
            <span className="block text-lg">{formatPortions(portions)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function CarbPlan({ carbs, onSwapped }: { carbs: Carbs; onSwapped: () => Promise<unknown> }) {
  const { gPerHour, isMaximum, totalG, plannedG, stops, carry, usesDefaults } = carbs;
  const hasItems = stops.length > 0;
  return (
    <>
      <p className="font-data text-4xl font-semibold">{isMaximum ? "Maks " : "±"}{gPerHour} g<span className="ml-2 text-lg text-muted">karbo per jam</span></p>
      <p className="text-base text-muted">{hasItems ? `Rencana ini berisi sekitar ${formatGrams(plannedG)} karbo.` : `Total sekitar ${formatGrams(totalG)} karbo.`}</p>
      {!hasItems && <p className="mt-3 text-lg">Belum ada item yang cocok dengan alergi atau pantanganmu. Tambahkan makananmu sendiri di stok fueling.</p>}
      {hasItems && (
        <>
          <Stops stops={stops} />
          <h3 id={CARRY_HEADING_ID} tabIndex={-1} className={`mt-4 outline-none ${LABEL_CLASS}`}>Bawa</h3>
          {usesDefaults && <p className="mt-1 text-base">Ini contoh dari daftar bawaan. Isi stokmu supaya sesuai dengan yang ada di rumah.</p>}
          <ul className="mt-1">{carry.map((item) => <CarryRow key={item.itemId} item={item} onSwapped={onSwapped} />)}</ul>
        </>
      )}
    </>
  );
}

/** Kartu Sebelum ride: makan & minum saat ride, lalu sebelum berangkat (FR-PRG-05, FR-FUE-01/02). Semua angka dari server. */
export function FuelingPlan({ fueling: { plan, preRide }, onSwapped }: { fueling: SessionFueling; onSwapped: () => Promise<unknown> }) {
  return (
    <div>
      <Panel title="Makan & minum saat ride">
        {plan.carbs && <CarbPlan carbs={plan.carbs} onSwapped={onSwapped} />}
        {!plan.carbs && !plan.medical && <p className="font-data text-3xl font-semibold">Cukup minum</p>}
        {plan.medical && <p className="mb-3 max-w-prose text-lg">Kamu mencatat kondisi medis di skrining, jadi PACEY tidak memberi angka makan dan minum. Tanyakan kebutuhanmu ke dokter atau ahli gizi.</p>}
        <p className={`max-w-prose text-lg ${plan.carbs ? "mt-4 border-t border-rule pt-3" : "mt-1"}`}>{drinkText(plan)}</p>
        {plan.drink.mlPerHour && <p className="mt-1 text-base text-muted">Rentang ml adalah perkiraan dari panduan ACSM untuk pelari.</p>}
        {plan.carbs && <div className="mt-4 mb-1"><ButtonLink href={ROUTES.fuelStock}>Atur stok fueling</ButtonLink></div>}
      </Panel>
      <Panel title="Sebelum berangkat">
        <p className="max-w-prose text-lg">{preRideText(preRide)}</p>
      </Panel>
      <Panel title="Cuaca">
        <p className="text-lg text-muted">Prakiraan menyusul</p>
      </Panel>
    </div>
  );
}
