// "Geser sesi Sabtu" = Sabtu minggu ini. Model gratis kadang mengambil Sabtu minggu depan; di sini diluruskan sebelum menjadi kartu.
import { addDays } from "../time";
import { englishDay, indonesianDay } from "./session-names";

type Choice = { session_id: string; new_date?: string | null };
/** Kata atau angka yang menunjuk minggu atau tanggal tertentu: pilihan model dibiarkan. */
const NAMES_A_WEEK = /\b(?:depan|dpn|mingdep|berikut\w*|selanjutnya|mendatang|pekan|lusa|next|following|upcoming)\b|\b(?:senin|selasa|rabu|kamis|jumat|sabtu|minggu) besok\b|\d/i;

/** `said` = pesan ini dan beberapa pesan pengguna sebelumnya; `sessions` = sesi yang masih terbuka. */
export function preferThisWeek<T extends Choice>(choice: T, said: string[], sessions: { id: string; date: string }[], nextMonday: string): T {
  const picked = sessions.find(({ id }) => id === choice.session_id);
  if (!picked || picked.date < nextMonday || said.some((text) => NAMES_A_WEEK.test(text))) return choice;
  if (!said.some((text) => [indonesianDay(picked.date), englishDay(picked.date)].some((day) => text.toLowerCase().includes(day.toLowerCase())))) return choice;
  const sameDay = sessions.find(({ date }) => date === addDays(picked.date, -7));
  if (!sameDay) return choice;
  return { ...choice, session_id: sameDay.id, ...(choice.new_date && choice.new_date >= nextMonday && { new_date: addDays(choice.new_date, -7) }) };
}
