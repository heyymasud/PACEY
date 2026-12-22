// Pembaca config_value (NFR-MNT-02): angka T3 dibaca saat runtime, cache 60 detik.
import { getRlsDb } from "../db";

const CACHE_MS = 60_000;

type Loader = (key: string) => Promise<unknown>;

export function createConfig(load: Loader, now: () => number = Date.now) {
  const cache = new Map<string, { value: unknown; at: number }>();
  return async function getConfig(key: string): Promise<unknown> {
    const hit = cache.get(key);
    if (hit && now() - hit.at < CACHE_MS) return hit.value;
    const value = await load(key);
    if (value === undefined) throw new Error(`config_value "${key}" tidak ada`);
    if (value === null) throw new Error(`config_value "${key}" bernilai null (angka T3 belum ditetapkan); isi dulu di tabel config_value`);
    cache.set(key, { value, at: now() });
    return value;
  };
}

export const getConfig = createConfig(async (key) => {
  const row = await getRlsDb().selectFrom("config_value").select("value").where("key", "=", key).executeTakeFirst();
  return row?.value;
});

export async function getNumberConfig(key: string): Promise<number> {
  const value = await getConfig(key);
  if (typeof value !== "number") throw new Error(`config_value "${key}" harus angka`);
  return value;
}
