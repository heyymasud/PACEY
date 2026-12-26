"use client";

import { useEffect, useSyncExternalStore } from "react";
import { fetchAccount } from "../api/athlete-api";
import type { Account } from "./types";

type AccountState = { account: Account | null; /** Pesan bila yang terakhir gagal dimuat. */ error: string | null };

/** Satu salinan untuk semua layar, supaya fotonya tidak berkedip saat pindah tab. Aman antar akun: masuk dan keluar selalu memuat dokumen baru. */
const EMPTY: AccountState = { account: null, error: null };
let state = EMPTY;
let latest = 0;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const publish = (next: AccountState) => { state = next; listeners.forEach((notify) => notify()); };

/** Setelah nama atau avatar diganti: selalu permintaan baru, dan jawaban permintaan yang lebih lama diabaikan. Gagal: yang lama tetap tampil. */
export function refreshAccount(): Promise<void> {
  const id = ++latest;
  const request = fetchAccount().then(
    (account) => { if (id === latest) publish({ account, error: null }); },
    (error: unknown) => { if (id === latest) publish({ ...state, error: error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi." }); },
  ).finally(() => { if (id === latest) loading = null; });
  loading = request;
  return request;
}

export const readAccount = () => state;
/** Layar baru ikut permintaan yang sedang berjalan. */
export const loadAccount = () => loading ?? refreshAccount();

/** Nama dan foto profil di kepala layar; `account` null = belum dimuat atau gagal (`error`). */
export function useAccount(): AccountState {
  useEffect(() => { void loadAccount(); }, []);
  return useSyncExternalStore(subscribe, readAccount, () => EMPTY);
}
