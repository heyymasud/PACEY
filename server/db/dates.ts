import { type RawBuilder, sql } from "kysely";

/** Kolom `date` sebagai "YYYY-MM-DD"; driver pg mengubahnya menjadi Date di zona waktu server. */
export const dateText = (column: string): RawBuilder<string> => sql<string>`${sql.ref(column)}::text`;
/** Tanggal lokal "YYYY-MM-DD" untuk dibandingkan dengan kolom `date`. */
export const asDate = (date: string): RawBuilder<Date> => sql<Date>`${date}::date`;
