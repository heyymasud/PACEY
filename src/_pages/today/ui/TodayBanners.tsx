import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { formatShortDate, type Today } from "@/entities/training-day";
import { DoctorClearance } from "@/features/doctor-clearance";
import { ResumeButton } from "@/features/pause-program";
import { RedFlagPanel } from "@/features/report-red-flag";
import { ROUTES } from "@/shared/config";
import { ButtonLink, StatusBanner } from "@/shared/ui";
import { SafetyBanner } from "./SafetyBanner";

const MAX_BANNERS = 2;

function connectionBanner({ connection, weatherCard }: Today, oauthResult: string | null): ReactNode {
  if (connection === "terhubung") return oauthResult === "berhasil" ? <StatusBanner key="terhubung" tone="info" title="intervals.icu terhubung">Riwayat latihanmu sedang diambil.</StatusBanner> : null;
  if (oauthResult === "gagal") {
    return <StatusBanner key="gagal" tone="galat" title="Belum terhubung" action={<ButtonLink href={ROUTES.settings}>Coba lagi</ButtonLink>}>Izin dari intervals.icu tidak selesai.</StatusBanner>;
  }
  if (connection === "terputus") {
    return <StatusBanner key="terputus" tone="perhatian" title="Koneksi intervals.icu terputus" action={<ButtonLink href={ROUTES.settings}>Hubungkan lagi</ButtonLink>}>Ride dan data tubuhmu berhenti masuk.</StatusBanner>;
  }
  return <StatusBanner key="belum" tone="info" title="Ride-mu belum bisa dibaca" action={<ButtonLink href={ROUTES.settings} variant={weatherCard ? "biasa" : "utama"}>Hubungkan intervals.icu</ButtonLink>}>Hubungkan intervals.icu supaya program mengikuti latihanmu.</StatusBanner>;
}

/** Urut dari yang paling gawat, paling banyak dua (brief hari-ini § 2). */
export function TodayBanners({ today, hasReported, onChanged }: { today: Today; /** Gejala darurat baru saja dilaporkan dari layar ini. */ hasReported: boolean; onChanged: (message: string) => Promise<void> }) {
  const oauthResult = useSearchParams().get("koneksi"); // dari callback OAuth
  const locked = hasReported ? "bendera_merah" : today.locked;
  const lock = locked && (
    <div key="kunci" className="flex flex-col gap-6">
      {locked === "bendera_merah" && <RedFlagPanel takesFocus={hasReported} />}
      {today.locked && <DoctorClearance onCleared={() => onChanged("Program dibuka.")} />}
    </div>
  );
  // Bendera merah tampil lewat kuncinya.
  const safety = today.alert && today.alert.level !== "merah" && !hasReported && <SafetyBanner key="keselamatan" alert={today.alert} onOverridden={() => onChanged("Sesi aslimu dikembalikan.")} />;
  const pause = today.pause && !locked && <StatusBanner key="jeda" tone="info" title={`Program dijeda sejak ${formatShortDate(today.pause.since)}`} action={<ResumeButton onResumed={() => onChanged("Program dilanjutkan.")} />}>Tidak ada sesi sampai kamu melanjutkan. Minggu pertama setelah itu dibuat lebih ringan.</StatusBanner>;
  return [lock, safety, pause, connectionBanner(today, oauthResult)].filter(Boolean).slice(0, MAX_BANNERS);
}
