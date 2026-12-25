"use client";

import type { ReactNode } from "react";
import { InfoTip } from "./InfoTip";
import { LABEL_CLASS } from "./label-class";
import { useT } from "../i18n";

type DataFieldProps = {
  label: string;
  /** null = data belum ada; `emptyText` ditampilkan, bukan angka 0. */
  value: ReactNode | null;
  unit?: string;
  emptyText?: string;
  info?: { term: string; text: string };
};

/** Label lalu nilai; cekungannya (`well`) milik pembungkusnya. */
export function DataField({ label, value, unit, emptyText, info }: DataFieldProps) {
  const t = useT();
  return (
    <div className="min-w-0">
      {info ? (
        <InfoTip label={label} term={info.term}>{info.text}</InfoTip>
      ) : (
        <span className={`block ${LABEL_CLASS}`}>{label}</span>
      )}
      {value === null ? (
        <p className="mt-1 text-base text-muted">{emptyText ?? t("Belum ada data")}</p>
      ) : (
        <p className="mt-0.5 text-2xl font-bold tracking-tight wrap-anywhere">
          {value}
          {unit && <span className="text-sm font-semibold tracking-normal text-muted"> <span className="inline-block">{unit}</span></span>}
        </p>
      )}
    </div>
  );
}
