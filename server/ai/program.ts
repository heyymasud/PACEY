// AI menyusun minggu di dalam pagar mesin aturan (arsitektur § 2.3, § 3.4; BR-PRG-14, NFR-AIS-01).
import { z } from "zod";
import { t } from "../i18n";
import { logger } from "../logger";
import { type Constraints, estimateLoad, fallbackWeek, type Goal, type PlannedSession, SESSION_KINDS, SESSION_LIBRARY, validateWeek } from "../rules/program";
import { AiInvalidOutputError, type GenerateJson } from "./client";
import { describeStyle, type Voice } from "./voice";

/** Semua yang dikirim ke LLM (NFR-PRV-02): tanpa nama, umur, berat, lokasi, atau data kesehatan. */
export type ProgramFacts = {
  goals: Goal[];
  /** Ringkasan 4 minggu terakhir, urut lama → baru. */
  recentWeeks: { rides: number; minutes: number; load: number }[];
  /** Diisi untuk laporan mingguan; null saat program pertama atau susun ulang. */
  lastWeek: { plannedSessions: number; plannedMin: number; rides: number; minutes: number } | null;
};
export type ExplainedSession = PlannedSession & { explanation: string };
export type WeekDraft = { explanation: string; review: string | null; sessions: ExplainedSession[] };

const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const MAX_ATTEMPTS = 2;
const text = z.string().trim().min(1).max(700);

const draftSchema = z.object({
  explanation: text,
  review: text.nullable(),
  sessions: z.array(z.object({
    weekday: z.number().int().min(0).max(6),
    kind: z.enum(SESSION_KINDS),
    durationMin: z.number().int().min(0).max(600),
    blocks: z.array(z.object({ minutes: z.number().int().min(1).max(60), zone: z.union([z.literal(3), z.literal(4)]) })),
    explanation: text,
  })).max(7),
});
type RawDraft = z.infer<typeof draftSchema>;

export const buildProgramSystem = (voice: Voice) => `Kamu pelatih sepeda PACEY untuk pesepeda pemula di Indonesia. Susun sesi satu minggu di dalam batas yang diberikan, lalu jelaskan alasannya.

Jenis sesi (kind):
- istirahat: durationMin 0, blocks [].
- pemulihan: 30-45 menit Zona 1, blocks [].
- endurance: 45-90 menit Zona 2, blocks []. Inti program.
- ride_panjang: minimal 45 menit Zona 2, blocks []. Maksimal satu, hanya di hari ride panjang.
- tempo: 45-90 menit, blocks berisi blok zone 3, contoh [{"minutes":10,"zone":3},{"minutes":10,"zone":3}]. Sesi berat.
- interval: 45-90 menit, blocks berisi blok zone 4, tiap blok maksimal 8 menit. Sesi berat.

Aturan wajib:
- Pakai hanya kind yang ada di kind_yang_boleh.
- Satu entri untuk setiap hari yang diminta. weekday: 0 = Senin sampai 6 = Minggu.
- Durasi tidak melebihi menit maksimal hari itu; hari 0 menit harus istirahat.
- Maksimal 6 hari gowes. Sesi berat tidak melebihi batas, tidak berurutan, dan jumlah sesi Zona 2 lebih banyak dari sesi berat.
- Total menit blok maksimal separuh durasi sesi.
- Total perkiraan beban tidak melebihi batas. Usahakan 80-100% dari batas bila harinya cukup.
- Durasi dalam kelipatan 5 menit.
- Fase puncak: latihan paling mirip event, sebelum taper. Fase taper: durasi dipendekkan supaya segar di hari event, tetapi jumlah hari gowes dan sesi beratnya dipertahankan selama masih muat.
- hari_event = hari pengguna ikut event. Hari itu istirahat (0 menit). hari_ringan = hari di sekitar event: hanya pemulihan, endurance pendek, atau istirahat. Kalau ada event, sebutkan di "explanation" minggu.

Gaya penjelasan:
- ${describeStyle(voice)}. Tanpa istilah teknis yang sulit, tanpa istilah CTL/ATL/ramp.
- "explanation" minggu: 2-3 kalimat, kenapa minggu ini disusun begini. "explanation" sesi: 1 kalimat manfaat sesi itu.
- "review": 1-2 kalimat tentang minggu lalu bila datanya diberikan, tanpa menghakimi; selain itu null.
- Jangan menyebut angka gizi atau kalori, jangan mendiagnosis, dan jangan menyarankan gowes dalam kondisi sangat lapar.

Jawab hanya dengan JSON: {"explanation": string, "review": string|null, "sessions": [{"weekday": number, "kind": string, "durationMin": number, "blocks": [{"minutes": number, "zone": 3|4}], "explanation": string}]}`;

function allowedKinds(c: Constraints) {
  const hard = c.maxHardSessions === 0 ? [] : c.allowsInterval ? ["tempo", "interval"] : ["tempo"];
  // Minggu event: hari ride panjangnya sudah terpakai event.
  const long = c.events.length > 0 ? [] : ["ride_panjang"];
  return ["istirahat", "pemulihan", "endurance", ...long, ...hard];
}

export function buildProgramPrompt(facts: ProgramFacts, c: Constraints): string {
  return JSON.stringify({
    fase: c.phase,
    minggu_dalam_siklus: c.weekInCycle,
    minggu_pemulihan: c.recoveryWeek,
    target: facts.goals,
    utamakan_zona_2: c.prioritizeZone2,
    hari: c.maxMinutes.flatMap((maxMinutes, weekday) => (weekday < c.firstWeekday ? [] : [{ weekday, nama: DAY_NAMES[weekday], menit_maksimal: maxMinutes }])),
    // Di minggu event, longRideWeekday = hari event; bila dikirim, model menaruh sesi di sana.
    hari_ride_panjang: c.events.length > 0 ? null : c.longRideWeekday,
    ride_panjang_menit_maksimal: c.longRideMaxMin,
    hari_event: c.events.map(({ weekday, isMain }) => ({ weekday, nama: DAY_NAMES[weekday], jenis: isMain ? "event utama" : "event latihan" })),
    hari_ringan: c.easyDays.filter((day) => day >= c.firstWeekday),
    kind_yang_boleh: allowedKinds(c),
    sesi_berat_maksimal: c.maxHardSessions,
    hari_pertama_boleh_berat: !c.previousDayHard,
    beban_maksimal: Math.floor(c.maxLoad),
    beban_per_jam_tiap_zona: c.loadPerHour,
    catatan: c.notes,
    empat_minggu_terakhir: facts.recentWeeks,
    minggu_lalu: facts.lastWeek,
  });
}

/** Hari yang tidak disebut model = istirahat; zona selalu dari pustaka, bukan dari model. */
function toSessions(raw: RawDraft["sessions"], c: Constraints): ExplainedSession[] {
  const given = raw.filter((s) => s.kind !== "istirahat" || s.weekday >= c.firstWeekday)
    .map((s) => ({ ...s, ...(s.kind === "istirahat" && { durationMin: 0, blocks: [] }), zoneTarget: SESSION_LIBRARY[s.kind].zone }));
  const missing = DAY_NAMES.flatMap((_, weekday) => (weekday < c.firstWeekday || given.some((s) => s.weekday === weekday) ? [] : [weekday]))
    .map((weekday) => ({ weekday, kind: "istirahat" as const, durationMin: 0, zoneTarget: null, blocks: [], explanation: t("Hari istirahat supaya badan menyerap latihan.") }));
  return [...given, ...missing].sort((a, b) => a.weekday - b.weekday);
}

/** BR-FUE-03, BR-PRG-17: program tidak punya angka gizi, jadi angka gizi apa pun di teks adalah karangan. */
const NUTRITION_NUMBER = /\d\s*(?:g|gr|grams?|mg|milligrams?|kkal|kcal|kalori|kilokalori|calories?)\b/i;

function findProblems({ explanation, review, sessions }: WeekDraft, c: Constraints): string[] {
  const problems = validateWeek(sessions, c).map((v) => (v.rule === "BR-PRG-03" ? `${v.message}: drafmu ${Math.ceil(sessions.reduce((sum, s) => sum + estimateLoad(s, c.loadPerHour), 0))}, batas ${Math.floor(c.maxLoad)}` : v.message));
  const rides = (week: PlannedSession[]) => week.some((s) => s.kind !== "istirahat");
  if (!rides(sessions) && rides(fallbackWeek(c))) problems.push("Tidak ada sesi gowes padahal masih ada hari yang bisa dipakai");
  if ([explanation, review ?? "", ...sessions.map((s) => s.explanation)].some((t) => NUTRITION_NUMBER.test(t))) problems.push("Penjelasan memuat angka gizi atau kalori");
  return problems;
}

export type DraftOptions = { userId: string | null; voice: Voice; signal: AbortSignal; generate: GenerateJson };

/** Draf AI yang lolos semua aturan, atau null setelah dua kali gagal (AC-PRG-03). AiUnavailableError diteruskan ke pemanggil. */
export async function draftWeek(facts: ProgramFacts, c: Constraints, { userId, voice, signal, generate }: DraftOptions): Promise<WeekDraft | null> {
  const base = buildProgramPrompt(facts, c);
  let feedback = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let problems: string[];
    try {
      const raw = await generate({ task: "program", userId, system: buildProgramSystem(voice), user: base + feedback, schema: draftSchema, signal });
      const draft = { explanation: raw.explanation, review: facts.lastWeek && raw.review, sessions: toSessions(raw.sessions, c) };
      problems = findProblems(draft, c);
      if (problems.length === 0) return draft;
      feedback = `\n\nDraf sebelumnya: ${JSON.stringify(raw.sessions.map(({ weekday, kind, durationMin, blocks }) => ({ weekday, kind, durationMin, blocks })))}`;
    } catch (error) {
      if (!(error instanceof AiInvalidOutputError)) throw error;
      problems = [error.message];
      feedback = "";
    }
    logger.warn({ userId, attempt, problems }, "draf program AI ditolak");
    feedback += `\n\nJawaban sebelumnya ditolak. Perbaiki: ${problems.join("; ")}`;
  }
  return null;
}
