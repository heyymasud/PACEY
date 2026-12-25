"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Avatar, fetchProgress, type Progress, ProofList, saveProgressChoice, TIER_NAMES, TierStatus } from "@/entities/progress";
import { monthReportPath, ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { useLoad } from "@/shared/lib";
import { ButtonLink, Columns, LINK_CLASS, LoadError, Panel, StatusBanner } from "@/shared/ui";
import { BadgeList } from "./BadgeList";
import { MissionList } from "./MissionList";
import { XpGuide } from "./XpGuide";

function Skeleton() {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")} className="mt-6">
      <Columns start={<><div className="h-80 surface" /><div className="h-52 surface" /></>} end={<div className="h-72 surface" />} />
    </div>
  );
}

function TierPanel({ progress, isNew }: { progress: Progress; isNew: boolean }) {
  const t = useT();
  const { tier, gender, hasProgram } = progress;
  return (
    <section className="surface px-5 py-6 text-center">
      <Avatar tier={tier} gender={gender} className={`mx-auto h-auto w-44 max-w-full lg:w-52 ${isNew ? "grow-in" : ""}`} />
      <h2 className="mt-4 text-[min(1.875rem,10vw)] leading-tight font-bold tracking-tight">{isNew ? t("Naik ke tier {tier}!", { tier }) : t("Tier {tier}: {name}", { tier, name: t(TIER_NAMES[tier - 1]) ?? "" })}</h2>
      {isNew && <p className="mt-1 text-lg">{t("Sekarang kamu {name}. Ini hasil dari ride yang kamu jalani.", { name: t(TIER_NAMES[tier - 1]) ?? "" })}</p>}
      <div className="mt-4">{hasProgram ? <TierStatus {...progress} /> : <p className="text-lg">{t("XP mulai dihitung dari program pertamamu.")}</p>}</div>
    </section>
  );
}

function ProofPanel({ proof, lastMonth }: Pick<Progress, "proof" | "lastMonth">) {
  const t = useT();
  return (
    <Panel title={t("Yang berubah 4 minggu ini")}>
      <ProofList proof={proof} />
      {lastMonth && <Link href={monthReportPath(lastMonth)} className={`group mt-2 gap-1 text-base font-semibold ${LINK_CLASS}`}>{t("Lihat rapor bulan lalu")}<ChevronRight aria-hidden size={20} /></Link>}
    </Panel>
  );
}

/** Tier, misi, bukti progres, dan lencana (FR-GAM-01…05, UF-14). Kunjungan pertama setelah naik tier: perayaannya, lalu buktinya. */
export function ProgressView() {
  const t = useT();
  const { data, error, reload, retry } = useLoad(fetchProgress);
  const isNew = data !== null && data.tier > data.seenTier;
  const tier = data?.tier;
  useEffect(() => { if (isNew && tier) saveProgressChoice({ seenTier: tier }).catch(() => { /* dirayakan lagi di kunjungan berikutnya */ }); }, [isNew, tier]);
  if (!data) return error ? <div className="mt-6"><LoadError message={error.message} onRetry={retry} /></div> : <Skeleton />;
  const { away, missions, values, isStopped, isConnected, hasProgram } = data;
  const proof = <ProofPanel proof={data.proof} lastMonth={data.lastMonth} />;
  const mission = <MissionList missions={missions} xp={values.misi} isStopped={isStopped} />;
  return (
    <div className="mt-6 flex flex-col gap-6">
      {!isConnected && <StatusBanner tone="info" title={t("Ride-mu belum masuk")} action={<ButtonLink href={ROUTES.settings}>{t("Buka Pengaturan")}</ButtonLink>}>{t("XP sesi dihitung setelah intervals.icu terhubung.")}</StatusBanner>}
      {away && <StatusBanner tone="info" title={t("Selamat datang lagi")}>{t("Kebugaranmu turun dari {from} ke {to} selama jeda. Itu wajar dan bisa naik lagi pelan-pelan. Tier-mu tetap.", away)}</StatusBanner>}
      <Columns
        start={<><TierPanel progress={data} isNew={isNew} />{isNew ? proof : hasProgram && mission}</>}
        end={<>{isNew ? hasProgram && mission : hasProgram && proof}<BadgeList badges={data.badges} rules={data.badgeRules} /><XpGuide values={values} gender={data.gender} onSaved={reload} /></>}
      />
    </div>
  );
}
