"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Rating } from "@/features/rate-coach";
import { ApiError } from "@/shared/api";
import { fetchMessages, sendMessage } from "../api/chat-api";
import { decideRecovery, findAwaited, mergeLatest, setCardStatus } from "../lib/message-list";
import type { ChatCard, ChatEvent, Message, MessagePage, RideContext } from "./types";

/** Pesan yang sedang dijawab; diganti isi dari server begitu selesai. */
export type Draft = { question: string; ride: RideContext | null; answer: string; card: ChatCard | null; memories: string[]; /** Pertanyaannya sudah tampil dari server. */ isSaved: boolean };
type Outgoing = { message: string; ride: RideContext | null };
/** `text` = yang dikembalikan ke kotak tulis; `isAnswered` = jawaban coach sudah di layar. */
export type SendResult = { text: string; error: string | null; isAnswered: boolean };

const SENT: SendResult = { text: "", error: null, isAnswered: false };
const CUT_OFF = "Koneksi terputus. Coba lagi.";
const UNANSWERED = "Pesanmu belum terjawab. Kirim lagi.";
const UNKNOWN = "Koneksi terputus dan belum diketahui apakah pesanmu sampai. Muat ulang halaman sebelum mengirim lagi.";
const RECHECK_MS = 4_000;

const wait = (ms: number) => new Promise((resolve) => { setTimeout(resolve, ms); });

function applyEvent(draft: Draft, event: ChatEvent): Draft {
  if (event.type === "token") return { ...draft, answer: draft.answer + event.text };
  if (event.type === "card") return { ...draft, card: event.card };
  return event.type === "memory" ? { ...draft, memories: [...draft.memories, event.content] } : draft;
}

/** Isi layar bila jawabannya sudah diterima tetapi muat ulang gagal. */
function toMessages({ question, ride, answer, card }: Draft, { messageId, health }: { messageId: string; health: boolean }): Message[] {
  const shared = { kind: "biasa" as const, createdAt: new Date().toISOString(), rating: null };
  return [{ ...shared, id: `${messageId}-tanya`, role: "user", content: question, health: false, ride, cards: [] }, { ...shared, id: messageId, role: "assistant", content: answer.trim(), health, ride, cards: card ? [card] : [] }];
}

/** Riwayat yang sudah dimuat, supaya kembali ke Coach tidak mulai dari awal. Baru tampil setelah disambung dengan yang terbaru dari server: status bendera merah dan penilaiannya tidak boleh basi. Hanya ditulis di browser, dan hilang saat keluar karena halamannya dimuat ulang. */
let keptPage: MessagePage | null = null;

/** `onUnanswered`: pesan dari kunjungan sebelumnya yang akhirnya tidak terjawab; stabil (useCallback). */
export function useChat(onUnanswered: (result: SendResult) => void) {
  const [page, setPage] = useState<MessagePage | null>(null);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  /** Pertanyaan yang masih dijawab server saat layar ini dibuka. */
  const [awaited, setAwaited] = useState<Message | null>(null);
  /** Pesan yang ditahan sampai pertanyaan gejala dijawab. */
  const [held, setHeld] = useState<Outgoing | null>(null);
  const [isFlagged, setFlagged] = useState(false);
  /** "Diingat: …" per jawaban; hanya untuk yang baru datang. */
  const [memories, setMemories] = useState<Record<string, string[]>>({});
  const isSending = useRef(false);

  const reload = useCallback(() => fetchMessages().then((latest) => {
    setPage((known) => mergeLatest(known ?? keptPage, latest));
    setAwaited(findAwaited(latest, Date.now()));
    setLoadError(null);
    return latest;
  }), []);
  const retry = useCallback(() => { reload().catch(setLoadError); }, [reload]);
  useEffect(retry, [retry]);
  useEffect(() => { if (page) keptPage = page; }, [page]);
  useEffect(() => {
    if (!awaited || draft) return;
    const timer = setInterval(() => {
      reload().then(({ messages }) => {
        if (!messages.some(({ id }) => id === awaited.id)) onUnanswered({ ...SENT, text: awaited.content, error: UNANSWERED });
      }).catch(() => { /* dicek lagi di putaran berikutnya */ });
    }, RECHECK_MS);
    return () => clearInterval(timer);
  }, [awaited, draft, reload, onUnanswered]);

  /** `onArrived` dipanggil tepat sebelum pesannya disisipkan. */
  async function loadOlder(onArrived: () => void) {
    const before = page?.messages[0]?.id;
    const older = await fetchMessages(before);
    onArrived();
    // Halamannya bisa sudah diganti muat ulang; menyambung di situ membuat celah.
    setPage((known) => (known && known.messages[0]?.id === before ? { ...known, hasMore: older.hasMore, messages: [...older.messages, ...known.messages] } : known));
  }

  /** Keputusannya sudah tersimpan: gagal memuat ulang tidak boleh tampak sebagai gagal memutuskan. */
  async function settleCard(cardId: string, status: ChatCard["status"]) {
    setPage((known) => known && setCardStatus(known, cardId, status));
    await reload().catch(() => undefined);
  }

  const settleRating = (messageId: string, rating: Rating) => setPage((known) => known && { ...known, messages: known.messages.map((message) => (message.id === messageId ? { ...message, rating } : message)) });

  async function send({ message, ride }: Outgoing, redFlagDenied = false): Promise<SendResult> {
    if (isSending.current) return { ...SENT, text: message };
    isSending.current = true;
    setHeld(null);
    const lastId = page?.messages.at(-1)?.id;
    let current: Draft = { question: message, ride, answer: "", card: null, memories: [], isSaved: false };
    setDraft(current);
    let last: ChatEvent | null = null;
    try {
      await sendMessage({ message, contextActivityId: ride?.id ?? null, redFlagDenied }, (event) => {
        last = event;
        current = applyEvent(current, event);
        setDraft(current);
      });
      return await settle(last, current, lastId);
    } catch (error) {
      if (error instanceof ApiError && error.status === 0) return await settle(last, current, lastId);
      return { ...SENT, text: message, error: error instanceof Error ? error.message : CUT_OFF };
    } finally {
      setDraft(null);
      isSending.current = false;
    }
  }

  async function settle(last: ChatEvent | null, sent: Draft, lastId: string | undefined): Promise<SendResult> {
    switch (last?.type) {
      case "done": {
        const { messageId } = last;
        setMemories((known) => ({ ...known, [messageId]: sent.memories }));
        await reload().catch(() => setPage((known) => known && { ...known, messages: [...known.messages, ...toMessages(sent, last)] }));
        return { ...SENT, isAnswered: true };
      }
      case "red_flag":
        setFlagged(true);
        return SENT;
      case "red_flag_check":
        setHeld({ message: sent.question, ride: sent.ride });
        return SENT;
      case "error":
        if (last.code === "QUOTA") await reload().catch(() => undefined); // habis di perangkat lain
        return { ...SENT, text: sent.question, error: last.message };
      default: return recover(sent, lastId);
    }
  }

  /** Koneksi putus di tengah; server tetap menyelesaikan jawabannya, jadi ditunggu sampai nasib pesannya jelas. */
  async function recover(sent: Draft, lastId: string | undefined): Promise<SendResult> {
    const startedAt = Date.now();
    let wasSaved = sent.answer !== "";
    for (;;) {
      const latest = await reload().catch(() => null);
      const outcome = decideRecovery({ latest, lastId, waitedMs: Date.now() - startedAt, wasSaved });
      if (outcome === "bendera_merah") setFlagged(true);
      if (outcome === "terjawab" || outcome === "bendera_merah") return { ...SENT, isAnswered: outcome === "terjawab" };
      if (outcome === "hilang") return { ...SENT, text: sent.question, error: wasSaved ? UNANSWERED : CUT_OFF };
      if (outcome === "tidak_diketahui") return { ...SENT, text: sent.question, error: UNKNOWN };
      if (latest) {
        const isSaved = latest.messages.at(-1)?.role === "user" && latest.messages.at(-1)?.id !== lastId;
        wasSaved ||= isSaved;
        setDraft({ ...sent, isSaved });
      }
      await wait(RECHECK_MS);
    }
  }

  return { page, loadError, draft, isAwaiting: awaited !== null, held, isFlagged, memories, retry, loadOlder, settleCard, settleRating, send, flag: () => setFlagged(true) };
}
