// Isi notifikasi pagi dan malam: template, tanpa AI, tanpa angka kesehatan (FR-WEA-04, FR-NTF-01; brief adaptif-harian § 6).
import type { SessionKind } from "./program";
import { nameDay, nameSession } from "./session-names";
import { headline, type Problem, type RideWeather, tipFor, type WeatherChange } from "./weather";

type Sized = { kind: SessionKind; durationMin: number };
/** `routine` = pengingat biasa, tanpa perubahan atau peringatan. */
export type Message = { title: string; body: string; routine?: true };
type WeatherPart = { weather: RideWeather; problems: Problem[]; proposal: WeatherChange | null } | null;

const clock = (time: string) => time.replace(":", ".");
const sentence = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

export function describeChange(change: WeatherChange, session: Sized): string {
  if (change.type === "jam") return `pindah ke jam ${clock(change.rideTime)}`;
  if (change.type === "hari") return `pindah ke ${nameDay(change.date)}`;
  if (change.type === "singkat") return `dipersingkat dari ${session.durationMin} ke ${change.durationMin} menit`;
  return "istirahat";
}

function weatherSentence(part: WeatherPart, session: Sized): string | null {
  if (!part) return null;
  const text = part.proposal ? `Usulan: ${describeChange(part.proposal, session)}. Buka untuk memutuskan.` : tipFor(part.problems, part.weather.desc) ?? `Cuaca: ${part.weather.desc.toLowerCase()}, ${part.weather.tempC}°C.`;
  return `${text}${part.weather.aqi === null ? " Kualitas udara belum tersedia." : ""} Sumber: BMKG.`; // atribusi di setiap tampilan prakiraan (FR-WEA-05)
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
  const move = moved.map((item) => `${nameSession(item.session)} yang terlewat dipindah ke ${nameDay(item.to)}.`).join(" ");
  const plan = ride && `${nameSession(ride)}, jam ${clock(rideTime)}.`;
  const sky = ride && weatherSentence(weather, ride);
  if (alert && !alert.overridden) {
    const isRest = alert.level === "oranye";
    return { title: isRest ? "Istirahat dulu hari ini" : "Perhatian: jalani lebih ringan", body: sentence(isRest ? "Badanmu butuh pulih." : "Badanmu memberi tanda lelah.", alert.seeDoctor && "Sudah lebih dari seminggu, periksa ke dokter.", plan, move, sky) };
  }
  if (moved.length > 0) return { title: "Sesimu dipindah", body: sentence(move, plan && `Hari ini: ${plan}`, sky) };
  if (!ride) return null;
  const [problem] = weather?.problems ?? [];
  if (problem && weather?.proposal) return { title: headline(problem, "hari ini"), body: sentence(plan, sky) };
  return { title: "Sesi hari ini", body: sentence(plan, sky), routine: true };
}

/** Data tubuh yang terlambat menaikkan peringatan setelah pesan pagi. */
export function safetyMessage(level: "kuning" | "oranye", session: Sized | null): Message {
  const plan = session && session.kind !== "istirahat" && `Sesi hari ini: ${nameSession(session)}.`;
  return level === "oranye" ? { title: "Istirahat dulu hari ini", body: sentence("Data tubuhmu yang baru masuk memberi tanda lelah kuat.", plan) }
    : { title: "Perhatian: jalani lebih ringan", body: sentence("Data tubuhmu yang baru masuk memberi tanda lelah.", plan) };
}

export const inactiveMessage = (): Message => ({ title: "Sudah beberapa hari tanpa gowes", body: "Mulai lagi dengan sesi ringan. Kalau sakit atau cedera, jeda programmu di Pengaturan." });

export function eveningMessage(session: Sized, rideTime: string, weather: NonNullable<WeatherPart>): Message {
  const [problem] = weather.problems;
  const calm = weather.weather.aqi === null ? "Sesi dan cuaca besok" : "Cuaca besok aman"; // kualitas udara tidak terbaca: jangan bilang aman
  return { title: problem ? headline(problem, "besok") : calm, body: sentence(`${nameSession(session)}, jam ${clock(rideTime)}.`, weatherSentence(weather, session)) };
}
