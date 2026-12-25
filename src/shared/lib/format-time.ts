import type { T } from "../i18n";

/** "05:30" → "05.30" (penulisan jam Indonesia); bahasa Inggris tetap "05:30". */
export const formatTime = (t: T, time: string) => (t.language === "id" ? time.replace(":", ".") : time);

/** "jam 05.30", jamnya tidak terpisah baris dari katanya. */
export const atTime = (t: T, time: string) => t("jam\u00a0{time}", { time: formatTime(t, time) });
