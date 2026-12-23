import type { ReactNode } from "react";
import { InfoTip } from "./InfoTip";
import { LABEL_CLASS } from "./label-class";

type DataFieldProps = {
  label: string;
  /** null = data belum ada; `emptyText` ditampilkan, bukan angka 0. */
  value: ReactNode | null;
  unit?: string;
  emptyText?: string;
  info?: { term: string; text: string };
};

/** Bergaris grid bersama: bungkus dengan `grid pr-px pb-px` agar garis yang bertemu tidak dobel. */
export function DataField({ label, value, unit, emptyText = "Belum ada data", info }: DataFieldProps) {
  return (
    <div className="-mr-px -mb-px min-w-0 border border-rule bg-field px-4 pt-3 pb-2">
      {info ? (
        <InfoTip label={label} term={info.term}>{info.text}</InfoTip>
      ) : (
        <span className={`block ${LABEL_CLASS}`}>{label}</span>
      )}
      {value === null ? (
        <p className="mt-2 text-base text-muted">{emptyText}</p>
      ) : (
        <p className="mt-1 font-data text-4xl font-semibold wrap-anywhere">
          {value}
          {unit && <> <span className="inline-block text-lg text-muted">{unit}</span></>}
        </p>
      )}
    </div>
  );
}
