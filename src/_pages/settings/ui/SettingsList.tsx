"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type SaveResult, saveSection, type SectionData, useSettings } from "@/entities/athlete";
import { LANGUAGE_NAMES, LANGUAGE_OPTIONS, useApplyLanguage } from "@/features/choose-language";
import { ConnectIntervals, ConnectLink } from "@/features/connect-intervals";
import { DoctorClearance } from "@/features/doctor-clearance";
import { DeviceForm, GoalsForm, ProfileForm, ScheduleForm } from "@/features/edit-athlete";
import { DeleteAccount, SignOut } from "@/features/leave-account";
import { PauseForm, ResumeButton } from "@/features/pause-program";
import { disablePush } from "@/features/push-subscribe";
import { THEME_LABELS, ThemeChoice, useTheme } from "@/features/switch-theme";
import { ROUTES } from "@/shared/config";
import { Button, LINK_CLASS, LoadError, SavedChoice, StaleNotice } from "@/shared/ui";
import { CONNECTION_SUMMARY, deviceSummary, goalsSummary, pauseSummary, profileSummary, scheduleSummary } from "../lib/summaries";
import { SettingsGroup, SettingsLink, SettingsRow } from "./SettingsRow";
import { TONE_LABELS, ToneChoice } from "./ToneChoice";
import { UploadRide } from "./UploadRide";
import { useT } from "@/shared/i18n";

const NEXT_WEEK = "Tersimpan. Berlaku mulai program minggu depan; minggu ini tidak berubah."; // BR-PRG-13

type RowId = keyof SectionData | "pause" | "connection" | "theme" | "upload";

/** `isUploadOpen` = datang dari tautan "Unggah file ride" (UPLOAD_PATH). */
export function SettingsList({ isUploadOpen }: { isUploadOpen: boolean }) {
  const t = useT();
  const { settings, error, stale, refresh, retry } = useSettings();
  const theme = useTheme();
  const applyLanguage = useApplyLanguage();
  const rowsRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLDivElement>(null);
  const [openRow, setOpenRow] = useState<RowId | null>(isUploadOpen ? "upload" : null);
  const [saved, setSaved] = useState<{ row: RowId; message: string } | null>(null);

  const isLoaded = settings !== null;
  useEffect(() => { if (isLoaded && isUploadOpen) uploadRef.current?.scrollIntoView({ block: "center" }); }, [isLoaded, isUploadOpen]);

  if (!settings) {
    if (error) return <LoadError message={error} onRetry={retry} />;
    return <div role="status" aria-label={t("Memuat")} className="h-96 surface" />;
  }

  const row = (id: RowId) => ({
    open: openRow === id,
    saved: saved?.row === id ? saved.message : null,
    onToggle: () => {
      setSaved(null);
      setOpenRow(openRow === id ? null : id);
    },
  });
  const form = <S extends keyof SectionData>(section: S, note: string) => ({
    submitLabel: t("Simpan"),
    onCancel: () => setOpenRow(null),
    onSave: async (data: SectionData[S]) => {
      const { wilayahReplaced }: SaveResult = await saveSection(section, data);
      await refresh();
      setOpenRow(null);
      setSaved({ row: section, message: wilayahReplaced ? t("{note} Prakiraan cuaca belum ada untuk {chosen}, jadi dipakai {used}, kelurahan terdekat di kota yang sama.", { note, chosen: wilayahReplaced.chosen, used: wilayahReplaced.used }) : note });
    },
  });

  const closePause = (message: string) => async () => {
    await refresh();
    setOpenRow(null);
    setSaved({ row: "pause", message });
  };

  return (
    <div className="flex flex-col gap-6">
      {stale > 0 && <StaleNotice failures={stale} onRefresh={refresh} />}
      {settings.locked && <DoctorClearance onCleared={async () => { if (await refresh()) rowsRef.current?.focus(); }} />}
      <div ref={rowsRef} tabIndex={-1} className="flex flex-col gap-5 outline-none">
        <SettingsGroup title={t("Latihan")}>
          <SettingsRow title={t("Jadwal")} summary={scheduleSummary(t, settings.schedule)} {...row("schedule")}><ScheduleForm initial={settings.schedule} {...form("schedule", t(NEXT_WEEK))} /></SettingsRow>
          <SettingsRow title={t("Target")} summary={goalsSummary(t, settings.goals)} {...row("goals")}><GoalsForm initial={settings.goals} {...form("goals", t(NEXT_WEEK))} /></SettingsRow>
          {!settings.locked && (
            <SettingsRow title={t("Jeda program")} summary={pauseSummary(t, settings.pausedSince)} {...row("pause")}>
              {settings.pausedSince ? <ResumeButton onResumed={closePause(t("Program dilanjutkan. Sisa minggu ini sedang disusun."))} /> : <PauseForm onPaused={closePause(t("Program dijeda. Istirahat saja dulu."))} />}
            </SettingsRow>
          )}
          <SettingsLink href={ROUTES.events} title={t("Event")} summary={t("Gran fondo, fun ride, atau lomba yang kamu ikuti")} />
          <SettingsLink href={ROUTES.fuelStock} title={t("Stok fueling")} summary={t("Makanan dan minuman untuk saat ride")} />
          <SettingsLink href={ROUTES.metrics} title={t("Ringkasan")} summary={t("Hasil latihanmu bersama PACEY")} />
        </SettingsGroup>
        <SettingsGroup title={t("Tentang kamu")}>
          <SettingsRow title={t("Profil")} summary={profileSummary(t, settings.profile)} {...row("profile")}><ProfileForm initial={settings.profile} {...form("profile", t(NEXT_WEEK))} /></SettingsRow>
          <SettingsRow title={t("Perangkat")} summary={deviceSummary(t, settings.device)} {...row("device")}><DeviceForm initial={settings.device} deviceHint={settings.connection.deviceHint} {...form("device", t("Tersimpan."))} /></SettingsRow>
        </SettingsGroup>
        <SettingsGroup title={t("Aplikasi")}>
          <SettingsRow title={t("Koneksi intervals.icu")} summary={t(CONNECTION_SUMMARY[settings.connection.status])} {...row("connection")}><ConnectIntervals connection={settings.connection} onChanged={refresh} /></SettingsRow>
          <div ref={uploadRef}>
            <SettingsRow title={t("Unggah ride")} summary={t("File FIT atau GPX, kalau ride-mu tidak masuk sendiri")} {...row("upload")}>
              <UploadRide connection={settings.connection} connect={settings.connection.oauthAvailable ? <ConnectLink>{t("Hubungkan")}</ConnectLink> : <Button onClick={row("connection").onToggle}>{t("Buka Koneksi")}</Button>} />
            </SettingsRow>
          </div>
          <SettingsRow title={t("Bahasa")} summary={LANGUAGE_NAMES[t.language]} {...row("language")}>
            <SavedChoice legend={t("Bahasa")} options={LANGUAGE_OPTIONS} value={t.language} onSave={async (language) => { await saveSection("language", { language }); applyLanguage(language); }} />
          </SettingsRow>
          <SettingsRow title={t("Nada coach")} summary={t(TONE_LABELS[settings.tone])} {...row("tone")}><ToneChoice tone={settings.tone} onSaved={refresh} /></SettingsRow>
          <SettingsRow title={t("Tampilan")} summary={t(THEME_LABELS[theme])} {...row("theme")}><ThemeChoice /></SettingsRow>
          {settings.isAdmin && <SettingsLink href={ROUTES.admin} title={t("Admin")} summary={t("Undang teman dan atur akun")} />}
        </SettingsGroup>
      </div>
      <div className="flex flex-col items-start gap-4">
        <SignOut beforeLeave={disablePush} />
        <Link href={ROUTES.privacy} className={`${LINK_CLASS} text-base text-muted`}>{t("Kebijakan privasi")}</Link>
        <DeleteAccount beforeLeave={disablePush} />
      </div>
    </div>
  );
}
