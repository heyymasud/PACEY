import { useSearchParams } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import type { Today } from "@/entities/training-day";
import { DoctorClearance } from "@/features/doctor-clearance";
import { EXTERNAL_URLS, ROUTES } from "@/shared/config";
import { ButtonLink, StatusBanner } from "@/shared/ui";

const MAX_BANNERS = 2;

function safetyBanner({ alert, body }: Today): ReactNode {
  if (alert === "kuning") return <StatusBanner key="kuning" tone="perhatian" title="Perhatian">Badanmu memberi tanda lelah. Jalani hari ini lebih ringan.</StatusBanner>;
  if (alert !== "oranye") return null;
  return (
    <StatusBanner key="oranye" tone="istirahat" title="Istirahat dulu">
      <p>{body.feeling === "sakit" ? "Kamu bilang sedang sakit. " : ""}Sesi hari ini tidak perlu dikejar.</p>
      <p className="mt-2">Nyeri dada, pingsan, atau sesak yang tidak biasa? Hentikan latihan dan hubungi {Object.entries(EXTERNAL_URLS.emergency).map(([number, href], i) => <Fragment key={number}>{i > 0 && " atau "}<a href={href} className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold underline">{number}</a></Fragment>)}.</p>
    </StatusBanner>
  );
}

function connectionBanner(connection: Today["connection"], oauthResult: string | null): ReactNode {
  if (connection === "terhubung") return oauthResult === "berhasil" ? <StatusBanner key="terhubung" tone="info" title="intervals.icu terhubung">Riwayat latihanmu sedang diambil.</StatusBanner> : null;
  if (oauthResult === "gagal") {
    return <StatusBanner key="gagal" tone="galat" title="Belum terhubung" action={<ButtonLink href={ROUTES.settings}>Coba lagi</ButtonLink>}>Izin dari intervals.icu tidak selesai.</StatusBanner>;
  }
  if (connection === "terputus") {
    return <StatusBanner key="terputus" tone="perhatian" title="Koneksi intervals.icu terputus" action={<ButtonLink href={ROUTES.settings}>Hubungkan lagi</ButtonLink>}>Ride dan data tubuhmu berhenti masuk.</StatusBanner>;
  }
  return <StatusBanner key="belum" tone="info" title="Ride-mu belum bisa dibaca" action={<ButtonLink href={ROUTES.settings} variant="utama">Hubungkan intervals.icu</ButtonLink>}>Hubungkan intervals.icu supaya program mengikuti latihanmu.</StatusBanner>;
}

/** Urut dari yang paling gawat, paling banyak dua (brief hari-ini § 2). */
export function TodayBanners({ today, onChanged }: { today: Today; onChanged: () => Promise<unknown> }) {
  const oauthResult = useSearchParams().get("koneksi"); // dari callback OAuth
  const lock = today.locked && <DoctorClearance key="kunci" onCleared={() => onChanged().then(() => document.querySelector("h1")?.focus())} />;
  return [lock, safetyBanner(today), connectionBanner(today.connection, oauthResult)].filter(Boolean).slice(0, MAX_BANNERS);
}
