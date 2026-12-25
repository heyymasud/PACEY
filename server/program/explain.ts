// Penjelasan tanpa AI (FR-PRG-04, NFR-REL-02): kalimat tetap dari fase, catatan pagar, dan jenis sesi.
import { t } from "../i18n";
import type { ProgramFacts, WeekDraft } from "../ai/program";
import { type Constraints, fallbackWeek, type Phase, type SessionKind } from "../rules/program";

const PHASES: Record<Phase, string> = {
  kalibrasi: "Minggu ini untuk kenalan dulu dengan kemampuanmu. Semua sesi santai, supaya program berikutnya pas dengan datamu.",
  fondasi: "Minggu ini membangun fondasi: lebih banyak gowes santai supaya badan terbiasa dan tahan lama.",
  bangun: "Minggu ini fase bangun: gowes santai tetap jadi inti, ditambah sesi berat pendek supaya kamu makin kuat.",
  puncak: "Minggu ini fase puncak: latihan paling mirip event-mu, sebelum bebannya diturunkan.",
  taper: "Minggu ini fase taper: durasinya dipendekkan supaya kakimu segar di hari event. Latihannya memang terasa kurang, dan itu disengaja.",
};
const EVENT_WEEK = "Hari di sekitar event dibuat ringan, dan event-nya dihitung sebagai ride berat minggu ini.";
const RECOVERY = "Minggu ini minggu pemulihan. Beban sengaja diturunkan dan semua sesi santai, supaya hasil latihan tiga minggu terakhir menempel.";
const NOTES: Record<Constraints["notes"][number], string> = {
  tanpa_hari: "Tidak ada hari yang bisa dipakai gowes, jadi minggu ini kosong. Ubah jadwal di Pengaturan untuk minggu berikutnya.",
  sisa_minggu_kosong: "Tidak ada hari gowes tersisa minggu ini. Program minggu depan disusun Minggu malam.",
  ride_panjang_terbatas: "Ride panjang dipotong mengikuti waktumu di hari itu, jadi daya tahan naik lebih pelan.",
};
const NO_ROOM = "Minggu ini istirahat dulu: tidak ada sesi gowes yang masih masuk batas beban aman untukmu. Istirahat juga bagian dari latihan.";
const ZONE2_FOCUS = "Gowes santai diperbanyak karena paling cocok untuk target turun berat badan.";
const SESSIONS: Record<SessionKind, string> = {
  istirahat: "Hari istirahat supaya badan menyerap latihan.",
  pemulihan: "Gowes sangat ringan untuk melancarkan pemulihan.",
  endurance: "Gowes santai yang stabil untuk membangun daya tahan.",
  ride_panjang: "Gowes santai lebih lama dari biasanya untuk melatih ketahanan.",
  tempo: "Blok agak berat supaya kamu kuat menahan kecepatan lebih lama.",
  interval: "Blok pendek yang berat untuk menaikkan kemampuan puncakmu.",
};

export function reviewWeek({ rides, minutes, plannedSessions }: NonNullable<ProgramFacts["lastWeek"]>): string {
  if (rides === 0) return t("Minggu lalu belum ada gowes yang tercatat. Tidak apa-apa, minggu ini mulai lagi pelan-pelan.");
  return t("Minggu lalu kamu gowes {rides} kali, total {minutes} menit, dari {plannedSessions} sesi yang direncanakan.", { rides, minutes, plannedSessions });
}

export function templateWeek(c: Constraints, lastWeek: ProgramFacts["lastWeek"]): WeekDraft {
  const sessions = fallbackWeek(c).map((session) => ({ ...session, explanation: t(SESSIONS[session.kind]) }));
  const empty = c.notes.find((note) => note === "tanpa_hari" || note === "sisa_minggu_kosong");
  const hasRide = sessions.some(({ kind }) => kind !== "istirahat");
  const explanation = empty ? t(NOTES[empty]) : !hasRide ? t(NO_ROOM)
    : [c.recoveryWeek ? RECOVERY : PHASES[c.phase], c.events.length > 0 && EVENT_WEEK, c.prioritizeZone2 && ZONE2_FOCUS, ...c.notes.map((note) => NOTES[note])].filter((part): part is string => Boolean(part)).map((part) => t(part)).join(" ");
  return { explanation, review: lastWeek && reviewWeek(lastWeek), sessions };
}
