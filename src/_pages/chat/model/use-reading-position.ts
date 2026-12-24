"use client";

import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { decideStart, findPlace, type Place } from "../lib/reading-place";

const NEAR_END_PX = 200;
/** Bertahan saat pindah halaman; null = di pesan terbaru. Hanya ditulis di browser, dan hilang saat keluar karena halamannya dimuat ulang. */
let keptPlace: Place | null = null;

const isNearEnd = () => document.documentElement.scrollHeight - window.scrollY - window.innerHeight < NEAR_END_PX;
const messagesIn = (list: HTMLElement | null) => [...(list?.querySelectorAll<HTMLElement>("[data-message]") ?? [])];

function currentPlace(list: HTMLElement | null): Place | null {
  return findPlace(messagesIn(list).map((element) => {
    const { top, bottom } = element.getBoundingClientRect();
    return { id: element.dataset.message ?? "", top, bottom };
  }));
}

function returnTo(list: HTMLElement | null, { id, top }: Place) {
  const element = messagesIn(list).find(({ dataset }) => dataset.message === id);
  if (element) window.scrollBy({ top: element.getBoundingClientRect().top - top, behavior: "instant" });
}

type Options = {
  listRef: RefObject<HTMLElement | null>;
  firstId: string | undefined;
  lastId: string | undefined;
  isRedFlagged: boolean;
  question: string | undefined;
  answer: string | undefined;
};

/** Posisi baca obrolan: mulai di pesan terbaru, tidak melompat saat pesan lama masuk, dan pesan baru hanya diikuti bila pengguna memang di bawah. */
export function useReadingPosition({ listRef, firstId, lastId, isRedFlagged, question, answer }: Options) {
  const [isAway, setAway] = useState(false);
  const [hasNew, setHasNew] = useState(false);
  /** Posisi awal sudah dipasang; sebelum itu pesan lama belum boleh dimuat sendiri. */
  const [isPlaced, setPlaced] = useState(false);
  const atEnd = useRef(true);
  const held = useRef<Place | null>(null);
  const seenId = useRef<string | undefined>(undefined);

  const goToEnd = useCallback(() => {
    atEnd.current = true;
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
  }, []);
  /** Panggil tepat sebelum pesan lama disisipkan. */
  const hold = useCallback(() => { held.current = currentPlace(listRef.current); }, [listRef]);

  useLayoutEffect(() => {
    if (held.current) returnTo(listRef.current, held.current);
    held.current = null;
  }, [firstId, listRef]);

  useEffect(() => {
    const track = () => {
      atEnd.current = isNearEnd();
      setAway(!atEnd.current);
      if (atEnd.current) setHasNew(false);
    };
    window.addEventListener("scroll", track, { passive: true });
    return () => window.removeEventListener("scroll", track);
  }, []);
  // Pembersihan layout effect berjalan sebelum daftarnya dilepas, jadi posisinya masih bisa diukur.
  useLayoutEffect(() => () => { keptPlace = atEnd.current ? null : currentPlace(listRef.current); }, [listRef]);

  useEffect(() => {
    if (!lastId || seenId.current === lastId) return;
    const isFirst = seenId.current === undefined;
    seenId.current = lastId;
    if (isFirst) {
      const start = decideStart({ isRedFlagged, kept: keptPlace, ids: messagesIn(listRef.current).map(({ dataset }) => dataset.message ?? "") });
      if (start === "tersimpan" && keptPlace) returnTo(listRef.current, keptPlace);
      if (start === "terbaru") goToEnd();
      else atEnd.current = isNearEnd();
      setAway(!atEnd.current);
      setPlaced(true);
    } else if (atEnd.current) goToEnd();
    else setHasNew(true);
  }, [lastId, isRedFlagged, listRef, goToEnd]);
  // Bendera merah bisa baru diketahui saat layar sudah terbuka, mis. dilaporkan dari HP lain.
  useEffect(() => {
    if (!isRedFlagged) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    atEnd.current = isNearEnd();
  }, [isRedFlagged]);
  useEffect(() => { if (question) goToEnd(); }, [question, goToEnd]);
  // Jawaban yang bertambah panjang hanya diikuti bila pengguna memang sedang di bawah.
  useEffect(() => { if (answer && atEnd.current) goToEnd(); }, [answer, goToEnd]);

  return { isAway, hasNew, isPlaced, hold, goToEnd };
}
