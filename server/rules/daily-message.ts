// Isi notifikasi pagi dan malam: template, tanpa AI, tanpa angka kesehatan (FR-WEA-04, FR-NTF-01; brief adaptif-harian § 6).
import { currentLanguage, t } from "../i18n";
import type { SessionKind } from "./program";
import { nameDay, nameSession } from "./session-names";
import { headline, type Problem, type RideWeather, tipFor, type WeatherChange } from "./weather";

type Sized = { kind: SessionKind; durationMin: number };
/** `routine` = pengingat biasa, tanpa perubahan atau peringatan. */
export type Message = { title: string; body: string; routine?: true };
type WeatherPart = { weather: RideWeather; problems: Problem[]; proposal: WeatherChange | null } | null;

const clock = (time: string) => (currentLanguage() === "en" ? time : time.replace(":", "."));
const planAt = (session: Sized, rideTime: string) => t("{session}, jam {time}.", { session: nameSession(session), time: clock(rideTime) });
const sentence = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

export function describeChange(change: WeatherChange, session: Sized): string {
  if (change.type === "jam") return t("pindah ke jam {time}", { time: clock(change.rideTime) });
  if (change.type === "hari") return t("pindah ke {day}", { day: nameDay(change.date) });
  if (change.type === "singkat") return t("dipersingkat dari {from} ke {to} menit", { from: session.durationMin, to: change.durationMin });
  return t("istirahat");
}

function weatherSentence(part: WeatherPart, session: Sized): string | null {
  if (!part) return null;
  const text = part.proposal ? t("Usulan: {change}. Buka untuk memutuskan.", { change: describeChange(part.proposal, session) }) : tipFor(part.problems, part.weather.desc) ?? t("Cuaca: {desc}, {tempC}°C.", { desc: part.weather.desc.toLowerCase(), tempC: part.weather.tempC });
  return sentence(text, part.weather.aqi === null && t("Kualitas udara belum tersedia."), t("Sumber: BMKG.")); // atribusi di setiap tampilan prakiraan (FR-WEA-05)
}

export type MorningFacts = {
  session: Sized | null;
  rideTime: string;
  alert: { level: "kuning" | "oranye"; overridden: boolean; seeDoctor: boolean } | null;
  moved: { session: Sized; to: string }[];
  weather: WeatherPart;
};

/** Satu pesan gabungan; perubahan dan peringatan dulu. null = tidak ada yang perlu dikabarkan. */
export function morningMessage({ session, rideTime, alert, moved, weather }: MorningFacts): Message | null {
  const ride = session && session.kind !== "istirahat" ? session : null;
  const move = moved.map((item) => t("{session} yang terlewat dipindah ke {day}.", { session: nameSession(item.session), day: nameDay(item.to) })).join(" ");
  const plan = ride && planAt(ride, rideTime);
  const sky = ride && weatherSentence(weather, ride);
  if (alert && !alert.overridden) {
    const isRest = alert.level === "oranye";
    return { title: isRest ? t("Istirahat dulu hari ini") : t("Perhatian: jalani lebih ringan"), body: sentence(isRest ? t("Badanmu butuh pulih.") : t("Badanmu memberi tanda lelah."), alert.seeDoctor && t("Sudah lebih dari seminggu, periksa ke dokter."), plan, move, sky) };
  }
  if (moved.length > 0) return { title: t("Sesimu dipindah"), body: sentence(move, plan && t("Hari ini: {plan}", { plan }), sky) };
  if (!ride) return null;
  const [problem] = weather?.problems ?? [];
  if (problem && weather?.proposal) return { title: headline(problem, t("hari ini")), body: sentence(plan, sky) };
  return { title: t("Sesi hari ini"), body: sentence(plan, sky), routine: true };
}

/** Data tubuh yang terlambat menaikkan peringatan setelah pesan pagi. */
export function safetyMessage(level: "kuning" | "oranye", session: Sized | null): Message {
  const plan = session && session.kind !== "istirahat" && t("Sesi hari ini: {session}.", { session: nameSession(session) });
  return level === "oranye" ? { title: t("Istirahat dulu hari ini"), body: sentence(t("Data tubuhmu yang baru masuk memberi tanda lelah kuat."), plan) }
    : { title: t("Perhatian: jalani lebih ringan"), body: sentence(t("Data tubuhmu yang baru masuk memberi tanda lelah."), plan) };
}

export const inactiveMessage = (): Message => ({ title: t("Sudah beberapa hari tanpa gowes"), body: t("Mulai lagi dengan sesi ringan. Kalau sakit atau cedera, jeda programmu di Pengaturan.") });

export function eveningMessage(session: Sized, rideTime: string, weather: NonNullable<WeatherPart>): Message {
  const [problem] = weather.problems;
  const calm = weather.weather.aqi === null ? t("Sesi dan cuaca besok") : t("Cuaca besok aman"); // kualitas udara tidak terbaca: jangan bilang aman
  return { title: problem ? headline(problem, t("besok")) : calm, body: sentence(planAt(session, rideTime), weatherSentence(weather, session)) };
}
