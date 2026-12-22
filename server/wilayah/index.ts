// Kelurahan untuk profil & prakiraan cuaca (FR-ONB-05, EC-ONB-02). Tabel wilayah tanpa RLS: bukan data pribadi.
import { sql } from "kysely";
import { getRlsDb } from "../db";

const SEARCH_LIMIT = 20;
const NEAREST_LIMIT = 6;
const NEAREST_PER_KECAMATAN = 2; // satu kecamatan bisa tidak dikenal BMKG seluruhnya

export type Wilayah = { code: string; kelurahan: string; kecamatan: string; kabkota: string; provinsi: string };

const COLUMNS = ["adm4_code as code", "kelurahan", "kecamatan", "kabkota", "provinsi"] as const;

/** Semua kata harus cocok di kelurahan/kecamatan/kota, jadi "menteng bogor" mempersempit hasil. */
export async function searchWilayah(query: string): Promise<Wilayah[]> {
  const words = query.trim().split(/\s+/).filter(Boolean).map((word) => word.replace(/[\\%_]/g, "\\$&"));
  if (words.length === 0) return [];
  let rows = getRlsDb().selectFrom("wilayah").select(COLUMNS);
  for (const word of words) rows = rows.where(sql<boolean>`concat_ws(' ', kelurahan, kecamatan, kabkota) ilike ${`%${word}%`}`);
  // ponytail: sequential scan 84 ribu baris (±60 ms); indeks pg_trgm bila pencarian terasa lambat.
  return rows.orderBy(sql`kelurahan ilike ${`${words[0]}%`}`, "desc").orderBy(sql`length(kelurahan)`).orderBy("adm4_code").limit(SEARCH_LIMIT).execute();
}

export async function findWilayah(code: string): Promise<(Wilayah & { timezone: string }) | undefined> {
  return getRlsDb().selectFrom("wilayah").select([...COLUMNS, "timezone"]).where("adm4_code", "=", code).executeTakeFirst();
}

/**
 * Kelurahan lain di kota yang sama, terdekat dulu.
 * ponytail: "terdekat" = kecamatan yang sama, lalu urutan kode; dataset tidak memuat koordinat.
 */
export async function nearestInCity(code: string): Promise<Wilayah[]> {
  const [prov, kab, kec, kel] = code.split(".");
  const kelDistance = sql<number>`abs(substr(adm4_code, 10, 4)::int - ${Number(kel)}::int)`;
  const ranked = getRlsDb().selectFrom("wilayah").select([...COLUMNS,
    sql<number>`abs(substr(adm4_code, 7, 2)::int - ${Number(kec)}::int)`.as("kec_distance"),
    sql<number>`row_number() over (partition by left(adm4_code, 8) order by ${kelDistance}, adm4_code)`.as("rank"),
  ]).where("adm4_code", "like", `${prov}.${kab}.%`).where("adm4_code", "<>", code);
  return getRlsDb().selectFrom(ranked.as("w")).select(["code", "kelurahan", "kecamatan", "kabkota", "provinsi"])
    .where("rank", "<=", NEAREST_PER_KECAMATAN).orderBy("kec_distance").orderBy("code").limit(NEAREST_LIMIT).execute();
}

/** Kode yang dipakai untuk cuaca: pilihan pengguna, atau kelurahan terdekat sekota bila BMKG tidak mengenalnya (EC-ONB-02). */
export async function resolveForecastWilayah(chosen: Wilayah, hasForecast: (code: string) => Promise<boolean | null>): Promise<Wilayah> {
  if ((await hasForecast(chosen.code)) !== false) return chosen;
  const candidates = await nearestInCity(chosen.code);
  const known = await Promise.all(candidates.map((c) => hasForecast(c.code)));
  return candidates.find((_, i) => known[i]) ?? chosen;
}
