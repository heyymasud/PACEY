"use client";

import { useEffect, useState } from "react";
import { markRead } from "../api/notification-api";

/** Jumlah belum dibaca, disegarkan tiap pindah layar. Membuka layar tujuan notifikasi sekaligus menandainya dibaca. */
export function useUnread(pathname: string): number {
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    let isCurrent = true;
    markRead(pathname).then((result) => { if (isCurrent) setUnread(result.unread); }, () => { /* hanya angka di menu; layarnya sendiri menampilkan galat */ });
    return () => { isCurrent = false; };
  }, [pathname]);
  return unread;
}
