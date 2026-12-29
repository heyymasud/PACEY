"use client";

import { Bike, CalendarDays, CirclePause, CirclePlay, FileText, Goal, Languages, Link2, LogOut, MessageCircle, ShieldCheck, Smile, SunMoon, Trash2, Upload, UserRound, Utensils, Watch } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type SaveResult, saveSection, type SectionData, useSettings } from "@/entities/athlete";
import { LANGUAGE_NAMES, LANGUAGE_OPTIONS, useApplyLanguage } from "@/features/choose-language";
import { ConnectIntervals, ConnectLink } from "@/features/connect-intervals";
import { DoctorClearance } from "@/features/doctor-clearance";
import { DeviceForm, GoalsForm, ProfileForm, ScheduleForm } from "@/features/edit-athlete";
import { DeleteAccountDialog, SignOutDialog } from "@/features/leave-account";
import { PauseForm, ResumeDialog } from "@/features/pause-program";
import { disablePush } from "@/features/push-subscribe";
import { THEME_LABELS, ThemeChoice, useTheme } from "@/features/switch-theme";
import { ROUTES } from "@/shared/config";
import { showToast } from "@/shared/lib";
import { Button, Columns, ListGroup, ListRow, ListSkeleton, LoadError, SavedChoice, Sheet, StaleNotice } from "@/shared/ui";
import { CONNECTION_SUMMARY, deviceSummary, goalsSummary, pauseSummary, scheduleSummary } from "../lib/summaries";
import { AvatarChoice } from "./AvatarChoice";
import { BikeList } from "./BikeList";
import { NameForm } from "./NameForm";
import { ProfileHeader } from "./ProfileHeader";
import { TONE_LABELS, ToneChoice } from "./ToneChoice";
import { UploadRide } from "./UploadRide";
import { useT } from "@/shared/i18n";

type OpenId = keyof SectionData | "pause" | "resume" | "connection" | "theme" | "upload" | "signOut" | "deleteAccount" | "name" | "avatar" | "bikes";
export type OpenOnLoad = "upload" | "schedule" | "bikes";

/** Satu baris = satu tombol; mengubahnya di lembar, hasilnya toast (brief interaksi-mobile § 3). `openOnLoad` = datang dari UPLOAD_PATH, SCHEDULE_PATH, atau BIKES_PATH. */
export function SettingsList({ openOnLoad }: { openOnLoad: OpenOnLoad | null }) {
  const t = useT();
  const { settings, error, stale, refresh, retry } = useSettings();
  const theme = useTheme();
  const applyLanguage = useApplyLanguage();
  const rowsRef = useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = useState<OpenId | null>(openOnLoad);
  const router = useRouter();
  // Tandanya sekali pakai: kembali atau memuat ulang tidak membuka lembarnya lagi.
  useEffect(() => { if (openOnLoad) router.replace(ROUTES.settings, { scroll: false }); }, [openOnLoad, router]);

  if (!settings) return error ? <LoadError message={error} onRetry={retry} /> : <ListSkeleton groups={2} rows={5} />;

  const close = () => setOpenId(null);
  const opens = (id: OpenId) => ({ onClick: () => setOpenId(id) });
  const layer = (id: OpenId) => ({ open: openId === id, onClose: close });
  /** Berlaku minggu depan (BR-PRG-13): dikatakan sebelum dan sesudah menyimpan. */
  const nextWeek = t("Berlaku mulai minggu depan; minggu ini tidak berubah.");
  const form = <S extends keyof SectionData>(section: S, done: string) => ({
    submitLabel: t("Simpan"),
    onSave: async (data: SectionData[S]) => {
      const { wilayahReplaced }: SaveResult = await saveSection(section, data);
      await refresh();
      close();
      showToast(wilayahReplaced ? t("{note} Prakiraan cuaca belum ada untuk {chosen}, jadi dipakai {used}, kelurahan terdekat di kota yang sama.", { note: done, chosen: wilayahReplaced.chosen, used: wilayahReplaced.used }) : done);
    },
  });
  const finish = async (message: string) => { await refresh(); close(); showToast(message); };
  const savedNextWeek = t("Tersimpan. Berlaku mulai program minggu depan.");

  return (
    <div data-wide className="flex flex-col gap-8">
      {stale > 0 && <StaleNotice failures={stale} onRefresh={refresh} />}
      {settings.locked && <DoctorClearance onCleared={async () => { if (await refresh()) rowsRef.current?.focus(); }} />}
      <div ref={rowsRef} tabIndex={-1} className="outline-none">
        <ProfileHeader profile={settings.profile} onEditName={() => setOpenId("name")} />
        <Columns
          start={<>
            <ListGroup title={t("Latihan")}>
              <ListRow icon={CalendarDays} label={t("Jadwal")} value={scheduleSummary(t, settings.schedule)} {...opens("schedule")} />
              <ListRow icon={Goal} label={t("Target")} value={goalsSummary(t, settings.goals)} {...opens("goals")} />
              <ListRow icon={Utensils} href={ROUTES.fuelStock} label={t("Stok fueling")} />
              {!settings.locked && <ListRow icon={settings.pausedSince ? CirclePlay : CirclePause} label={settings.pausedSince ? t("Lanjutkan program") : t("Jeda program")} detail={settings.pausedSince ? pauseSummary(t, settings.pausedSince) : undefined} {...opens(settings.pausedSince ? "resume" : "pause")} />}
            </ListGroup>
            <ListGroup title={t("Perangkat dan data")}>
              <ListRow icon={Link2} label={t("intervals.icu")} value={t(CONNECTION_SUMMARY[settings.connection.status])} detail={settings.connection.status === "terputus" ? t("Ride baru tidak masuk") : undefined} {...opens("connection")} />
              <ListRow icon={Watch} label={t("Perangkat")} value={deviceSummary(t, settings.device)} {...opens("device")} />
              <ListRow icon={Bike} label={t("Sepeda")} {...opens("bikes")} />
              <ListRow icon={Upload} label={t("Unggah ride")} {...opens("upload")} />
            </ListGroup>
          </>}
          end={<>
            <ListGroup title={t("Tentang kamu")}>
              <ListRow icon={UserRound} label={t("Data diri")} value={settings.profile?.wilayah.kelurahan ?? t("Belum diisi")} {...opens("profile")} />
              <ListRow icon={Smile} label={t("Avatar")} {...opens("avatar")} />
            </ListGroup>
            <ListGroup title={t("Aplikasi")}>
              <ListRow icon={Languages} label={t("Bahasa")} value={LANGUAGE_NAMES[t.language]} {...opens("language")} />
              <ListRow icon={MessageCircle} label={t("Nada coach")} value={t(TONE_LABELS[settings.tone])} {...opens("tone")} />
              <ListRow icon={SunMoon} label={t("Tampilan")} value={t(THEME_LABELS[theme])} {...opens("theme")} />
              {settings.isAdmin && <ListRow icon={ShieldCheck} href={ROUTES.admin} label={t("Admin")} detail={t("Undang teman dan atur akun")} />}
            </ListGroup>
            <ListGroup title={t("Akun")}>
              <ListRow icon={FileText} href={ROUTES.privacy} label={t("Kebijakan privasi")} />
              <ListRow icon={LogOut} label={t("Keluar")} hasChevron={false} {...opens("signOut")} />
              <ListRow icon={Trash2} label={t("Hapus akun")} tone="bahaya" hasChevron={false} {...opens("deleteAccount")} />
            </ListGroup>
          </>}
        />
      </div>

      <Sheet {...layer("schedule")} isForm title={t("Jadwal")} subtitle={nextWeek}><ScheduleForm initial={settings.schedule} {...form("schedule", savedNextWeek)} /></Sheet>
      <Sheet {...layer("goals")} isForm title={t("Target")} subtitle={nextWeek}><GoalsForm initial={settings.goals} {...form("goals", savedNextWeek)} /></Sheet>
      <Sheet {...layer("pause")} isForm title={t("Jeda program")}><PauseForm onPaused={() => finish(t("Program dijeda. Istirahat saja dulu."))} /></Sheet>
      <ResumeDialog {...layer("resume")} onResumed={() => finish(t("Program dilanjutkan. Sisa minggu ini sedang disusun."))} />
      <Sheet {...layer("profile")} isForm title={t("Data diri")} subtitle={nextWeek}><ProfileForm initial={settings.profile} {...form("profile", savedNextWeek)} /></Sheet>
      <Sheet {...layer("device")} isForm title={t("Perangkat")}><DeviceForm initial={settings.device} deviceHint={settings.connection.deviceHint} {...form("device", t("Tersimpan."))} /></Sheet>
      <Sheet {...layer("bikes")} isForm title={t("Sepeda")}><BikeList /></Sheet>
      <Sheet {...layer("connection")} isForm title={t("Koneksi intervals.icu")}><ConnectIntervals connection={settings.connection} onChanged={refresh} /></Sheet>
      <Sheet {...layer("upload")} isForm title={t("Unggah ride")}>
        <UploadRide connection={settings.connection} onDone={close} connect={settings.connection.oauthAvailable ? <ConnectLink>{t("Hubungkan")}</ConnectLink> : <Button {...opens("connection")}>{t("Buka Koneksi")}</Button>} />
      </Sheet>
      <Sheet {...layer("name")} isForm title={t("Namamu")}><NameForm onSaved={() => { close(); showToast(t("Tersimpan.")); }} /></Sheet>
      <Sheet {...layer("avatar")} title={t("Avatar")}><AvatarChoice onSaved={() => { close(); showToast(t("Avatar diganti.")); }} /></Sheet>
      <Sheet {...layer("language")} title={t("Bahasa")}><SavedChoice legend={t("Bahasa")} options={LANGUAGE_OPTIONS} value={t.language} onSave={async (language) => { await saveSection("language", { language }); close(); applyLanguage(language); }} /></Sheet>
      <Sheet {...layer("tone")} title={t("Nada coach")}><ToneChoice tone={settings.tone} onSaved={() => finish(t("Nada coach diganti."))} /></Sheet>
      <Sheet {...layer("theme")} title={t("Tampilan")}><ThemeChoice onSaved={close} /></Sheet>
      <SignOutDialog {...layer("signOut")} beforeLeave={disablePush} />
      <DeleteAccountDialog {...layer("deleteAccount")} beforeLeave={disablePush} />
    </div>
  );
}
