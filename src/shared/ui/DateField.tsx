"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { useT } from "../i18n";
import { monthGrid, shiftMonth } from "../lib";
import { ICON_BUTTON_CLASS } from "./icon-button-class";
import { PickerField } from "./PickerField";

type DateFieldProps = { label: string; error?: string; /** "2027-01-16"; "" = belum dipilih. */ value: string; /** Tanggal paling awal yang bisa dipilih. */ min: string; onChange: (value: string) => void };

const MONTH = 7;
const at = (date: string) => new Date(`${date}T00:00:00Z`);

/** Tombol mundur mati di bulan pertama, jadi fokus keyboard pindah ke tombol maju, bukan hilang. */
function Calendar({ value, min, onPick }: { value: string; min: string; onPick: (date: string) => void }) {
  const t = useT();
  const [month, setMonth] = useState((value || min).slice(0, MONTH));
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(t.locale, { timeZone: "UTC", ...options });
  const cells = monthGrid(month);
  const isFirst = month <= min.slice(0, MONTH);
  const nextRef = useRef<HTMLButtonElement>(null);
  function goBack() {
    const previous = shiftMonth(month, -1);
    setMonth(previous);
    if (previous <= min.slice(0, MONTH)) nextRef.current?.focus();
  }
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-2">
        <button type="button" disabled={isFirst} aria-label={t("Bulan sebelumnya")} onClick={goBack} className={`${ICON_BUTTON_CLASS} disabled:opacity-40`}><ChevronLeft aria-hidden size={21} /></button>
        <p aria-live="polite" className="text-lg font-bold">{format({ month: "long", year: "numeric" }).format(at(`${month}-01`))}</p>
        <button ref={nextRef} type="button" aria-label={t("Bulan berikutnya")} onClick={() => setMonth(shiftMonth(month, 1))} className={ICON_BUTTON_CLASS}><ChevronRight aria-hidden size={21} /></button>
      </div>
      {/* 1 Februari 2027 = Senin. */}
      <div aria-hidden className="grid grid-cols-7 text-center type-day text-muted">{Array.from({ length: 7 }, (_, i) => <span key={i}>{format({ weekday: "short" }).format(at(`2027-02-0${i + 1}`))}</span>)}</div>
      <div className="mt-2 grid grid-cols-7 gap-y-1">
        {cells.map((date, i) => date === null ? <span key={i} /> : (
          <button key={date} type="button" disabled={date < min} aria-pressed={date === value} aria-label={format({ dateStyle: "full" }).format(at(date))} onClick={() => onPick(date)} className="mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-full text-base font-semibold transition-colors not-disabled:hover:bg-ink/10 disabled:font-normal disabled:text-muted disabled:opacity-60 aria-pressed:accent-fill">
            {Number(date.slice(-2))}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Satu tanggal, dipilih dari kalender bulanan. */
export function DateField({ label, error, value, min, onChange }: DateFieldProps) {
  const t = useT();
  const text = value ? new Intl.DateTimeFormat(t.locale, { timeZone: "UTC", dateStyle: "full" }).format(at(value)) : t("Pilih tanggal");
  return <PickerField label={label} text={text} error={error} icon={CalendarDays}>{(done) => <Calendar value={value} min={min} onPick={(date) => { onChange(date); done(); }} />}</PickerField>;
}
