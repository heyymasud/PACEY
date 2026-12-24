"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { type SaveResult, saveSection, type SectionData, useSettings } from "@/entities/athlete";
import { ConnectIntervals } from "@/features/connect-intervals";
import { DoctorClearance } from "@/features/doctor-clearance";
import { DeviceForm, GoalsForm, ProfileForm, ScheduleForm } from "@/features/edit-athlete";
import { PauseForm, ResumeButton } from "@/features/pause-program";
import { disablePush } from "@/features/push-subscribe";
import { THEME_LABELS, ThemeChoice, useTheme } from "@/features/switch-theme";
import { authClient } from "@/shared/api";
import { ROUTES } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, LINK_CLASS, LoadError, StaleNotice, StatusBanner } from "@/shared/ui";
import { CONNECTION_SUMMARY, deviceSummary, goalsSummary, pauseSummary, profileSummary, scheduleSummary } from "../lib/summaries";
import { SettingsGroup, SettingsLink, SettingsRow } from "./SettingsRow";

const NEXT_WEEK = "Tersimpan. Berlaku mulai program minggu depan; minggu ini tidak berubah."; // BR-PRG-13

type RowId = keyof SectionData | "pause" | "connection" | "theme";

function SignOut() {
  const { pending, submit, message } = useSubmit(async () => {
    await disablePush().catch(() => { /* tidak boleh menahan keluar */ });
    const { error } = await authClient.signOut();
    if (error) throw new Error("Belum bisa keluar. Periksa koneksi lalu coba lagi.");
    window.location.replace(ROUTES.login); // dokumen baru: cache halaman akun ini tidak boleh terbawa ke akun berikutnya
  });
  return (
    <>
      {message && <StatusBanner tone="galat" title="Belum keluar">{message}</StatusBanner>}
      <Button onClick={submit} pendingLabel={pending && "Keluar…"}>Keluar</Button>
    </>
  );
}

export function SettingsList() {
  const { settings, error, stale, refresh, retry } = useSettings();
  const theme = useTheme();
  const rowsRef = useRef<HTMLDivElement>(null);
  const [openRow, setOpenRow] = useState<RowId | null>(null);
  const [saved, setSaved] = useState<{ row: RowId; message: string } | null>(null);

  if (!settings) {
    if (error) return <LoadError message={error} onRetry={retry} />;
    return <div role="status" aria-label="Memuat" className="h-96 surface" />;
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
    submitLabel: "Simpan",
    onCancel: () => setOpenRow(null),
    onSave: async (data: SectionData[S]) => {
      const { wilayahReplaced }: SaveResult = await saveSection(section, data);
      await refresh();
      setOpenRow(null);
      setSaved({ row: section, message: wilayahReplaced ? `${note} Prakiraan cuaca belum ada untuk ${wilayahReplaced.chosen}, jadi dipakai ${wilayahReplaced.used}, kelurahan terdekat di kota yang sama.` : note });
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
        <SettingsGroup title="Latihan">
          <SettingsRow title="Jadwal" summary={scheduleSummary(settings.schedule)} {...row("schedule")}><ScheduleForm initial={settings.schedule} {...form("schedule", NEXT_WEEK)} /></SettingsRow>
          <SettingsRow title="Target" summary={goalsSummary(settings.goals)} {...row("goals")}><GoalsForm initial={settings.goals} {...form("goals", NEXT_WEEK)} /></SettingsRow>
          {!settings.locked && (
            <SettingsRow title="Jeda program" summary={pauseSummary(settings.pausedSince)} {...row("pause")}>
              {settings.pausedSince ? <ResumeButton onResumed={closePause("Program dilanjutkan. Sisa minggu ini sedang disusun.")} /> : <PauseForm onPaused={closePause("Program dijeda. Istirahat saja dulu.")} />}
            </SettingsRow>
          )}
          <SettingsLink href={ROUTES.fuelStock} title="Stok fueling" summary="Makanan dan minuman untuk saat ride" />
          <SettingsLink href={ROUTES.metrics} title="Ringkasan" summary="Hasil latihanmu bersama PACEY" />
        </SettingsGroup>
        <SettingsGroup title="Tentang kamu">
          <SettingsRow title="Profil" summary={profileSummary(settings.profile)} {...row("profile")}><ProfileForm initial={settings.profile} {...form("profile", NEXT_WEEK)} /></SettingsRow>
          <SettingsRow title="Perangkat" summary={deviceSummary(settings.device)} {...row("device")}><DeviceForm initial={settings.device} deviceHint={settings.connection.deviceHint} {...form("device", "Tersimpan.")} /></SettingsRow>
        </SettingsGroup>
        <SettingsGroup title="Aplikasi">
          <SettingsRow title="Koneksi intervals.icu" summary={CONNECTION_SUMMARY[settings.connection.status]} {...row("connection")}><ConnectIntervals connection={settings.connection} onChanged={refresh} /></SettingsRow>
          <SettingsRow title="Tampilan" summary={THEME_LABELS[theme]} {...row("theme")}><ThemeChoice /></SettingsRow>
          <p className="border-t border-rule px-5 py-4 text-base text-muted">PACEY berbahasa Indonesia dengan nada santai. Pilihan lain menyusul.</p>
        </SettingsGroup>
      </div>
      <div className="flex flex-col items-start gap-4">
        <SignOut />
        <Link href={ROUTES.privacy} className={`${LINK_CLASS} text-base text-muted`}>Kebijakan privasi</Link>
      </div>
    </div>
  );
}
