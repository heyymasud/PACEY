"use client";

import type { ReactNode } from "react";
import { InfoTip } from "./InfoTip";
import { LABEL_CLASS, VALUE_CLASS, UNIT_CLASS } from "./label-class";
import { useT } from "../i18n";

type DataFieldProps = {
  label: string;
  /** null = data belum ada: ditulis, bukan angka 0. */
  value: ReactNode | null;
  unit?: string;
  info?: { term: string; text: string };
  /** Label di kiri, nilai di kanan: untuk nilai yang bisa berupa kalimat. */
  isRow?: boolean;
};

/** Label lalu nilai; cekungannya (`well`) milik pembungkusnya. */
export function DataField({ label, value, unit, info, isRow = false }: DataFieldProps) {
  const t = useT();
  return (
    <div className={isRow ? "flex min-h-11.5 flex-wrap items-center justify-between gap-x-3 py-1" : "min-w-0"}>
      {info ? (
        <InfoTip label={label} term={info.term}>{info.text}</InfoTip>
      ) : (
        <span className={`block ${LABEL_CLASS}`}>{label}</span>
      )}
      {value === null ? (
        <p className={isRow ? "text-base text-muted" : "mt-1 text-base text-muted"}>{t("Belum ada data")}</p>
      ) : (
        <p className={`${isRow ? "" : "mt-0.5"} ${VALUE_CLASS} wrap-anywhere`}>
          {value}
          {unit && <span className={UNIT_CLASS}> <span className="inline-block">{unit}</span></span>}
        </p>
      )}
    </div>
  );
}
