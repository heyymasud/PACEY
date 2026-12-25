// Bahasa dan nada coach (FR-ONB-02, FR-CHT-08). Hanya kalimat gaya di prompt yang berubah: aturan, tool, dan datanya sama (BR-CHT-06).
import type { Transaction } from "kysely";
import { z } from "zod";
import type { DB } from "../db/types";

export const LANGUAGES = ["id", "en"] as const;
export const TONES = ["santai", "formal", "tegas"] as const;
export type Language = (typeof LANGUAGES)[number];
export type Tone = (typeof TONES)[number];
export type Voice = { language: Language; tone: Tone };

export const DEFAULT_VOICE: Voice = { language: "id", tone: "santai" };

const STYLES: Record<Language, Record<Tone, string>> = {
  id: {
    santai: 'Bahasa Indonesia santai, hangat, dan menyemangati, pakai "kamu" dan "aku"',
    formal: 'Bahasa Indonesia baku dan sopan, pakai "Anda" dan "saya", tanpa kata gaul atau singkatan',
    tegas: 'Bahasa Indonesia singkat, lugas, dan langsung ke intinya, pakai "kamu" dan "aku", tanpa basa-basi, tetapi tidak memarahi atau merendahkan',
  },
  en: {
    santai: "write in English, relaxed, warm, and encouraging",
    formal: "write in English, polite and professional, without slang or contractions",
    tegas: "write in English, short, direct, and to the point, without small talk, but never scolding or belittling",
  },
};
/** Aturan dan contoh di prompt berbahasa Indonesia; tanpa ini model ikut menjawab dalam bahasa Indonesia. */
const ENGLISH_ONLY = ". Every sentence for the user must be in English, even though these instructions, the examples, and the data are in Indonesian. Translate Indonesian terms from the data; keep JSON keys, enum values, and the [FUELING] marker exactly as given";

export const describeStyle = ({ language, tone }: Voice): string => STYLES[language][tone] + (language === "en" ? ENGLISH_ONLY : "");

const voiceSchema = z.object({ language: z.enum(LANGUAGES), tone: z.enum(TONES) });
export const readVoice = async (trx: Transaction<DB>): Promise<Voice> => voiceSchema.parse(await trx.selectFrom("athlete").select(["language", "tone"]).executeTakeFirstOrThrow());
