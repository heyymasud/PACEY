"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Avatar, fetchProgress, type Progress, ProofList, saveProgressChoice, TIER_NAMES, TierStatus } from "@/entities/progress";
import { monthReportPath, ROUTES } from "@/shared/config";
import { useT } from "@/shared/i18n";
import { useLoad } from "@/shared/lib";
import { AppHeader } from "@/widgets/app-shell";
import { ButtonLink, Columns, LINK_CLASS, LoadError, Panel, StatusBanner } from "@/shared/ui";
import { BadgeList } from "./BadgeList";
import { MissionList } from "./MissionList";
import { RecentPanels } from "./RecentPanels";
import { XpGuide } from "./XpGuide";

function Skeleton() {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")} >
      <Columns start={<><div className="h-34 surface" /><div className="h-64 surface" /></>} end={<div className="h-72 surface" />} />
    </div>
  );
}

function TierPanel({ progress, isNew }: { progress: Progress; isNew: boolean }) {
  const t = useT();
  const { tier, gender, hasProgram } = progress;
  return (
    <section className={`hero flex flex-wrap items-center gap-x-5 gap-y-4 p-5 ${isNew ? "flex-col text-center" : ""}`}>
      <Avatar tier={tier} gender={gender} className={isNew ? "h-auto w-44 max-w-full grow-in" : "size-22 shrink-0"} />
      <div className={isNew ? "w-full" : "min-w-[min(100%,11rem)] flex-1"}>
      <h2 className={isNew ? "type-value" : "type-heading"}>{isNew ? t("Naik ke tier {tier}!", { tier }) : t("Tier {tier}: {name}", { tier, name: t(TIER_NAMES[tier - 1]) ?? "" })}</h2>
      {isNew && <p className="mt-1 text-base">{t("Sekarang kamu {name}. Ini hasil dari ride yang kamu jalani.", { name: t(TIER_NAMES[tier - 1]) ?? "" })}</p>}
      <div className="mt-3">{hasProgram ? <TierStatus {...progress} /> : <p className="text-base">{t("XP mulai dihitung dari program pertamamu.")}</p>}</div>
      </div>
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
  const { data, error, retry } = useLoad(fetchProgress);
  const isNew = data !== null && data.tier > data.seenTier;
  const tier = data?.tier;
  useEffect(() => { if (isNew && tier) saveProgressChoice({ seenTier: tier }).catch(() => { /* dirayakan lagi di kunjungan berikutnya */ }); }, [isNew, tier]);
  const header = <AppHeader title={t("Progres")} />;
  if (!data) return <>{header}{error ? <LoadError message={error.message} onRetry={retry} /> : <Skeleton />}</>;
  const { away, missions, values, isStopped, isConnected, hasProgram } = data;
  const proof = <ProofPanel proof={data.proof} lastMonth={data.lastMonth} />;
  const mission = <MissionList missions={missions} xp={values.misi} isStopped={isStopped} />;
  return (
    <>
    {header}
    <div className="flex flex-col gap-8">
      {!isConnected && <StatusBanner tone="info" title={t("Ride-mu belum masuk")} action={<ButtonLink href={ROUTES.settings}>{t("Buka Profil")}</ButtonLink>}>{t("XP sesi dihitung setelah intervals.icu terhubung.")}</StatusBanner>}
      {away && <StatusBanner tone="info" title={t("Selamat datang lagi")}>{t("Kebugaranmu turun dari {from} ke {to} selama jeda. Itu wajar dan bisa naik lagi pelan-pelan. Tier-mu tetap.", away)}</StatusBanner>}
      <Columns
        start={<><TierPanel progress={data} isNew={isNew} />{isNew ? proof : hasProgram && mission}</>}
        end={isNew ? hasProgram && mission : hasProgram && proof}
      />
      <RecentPanels />
      <Columns start={<BadgeList badges={data.badges} rules={data.badgeRules} />} end={<XpGuide values={values} />} />
    </div>
    </>
  );
}
