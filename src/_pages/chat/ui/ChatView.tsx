"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { RateCoach } from "@/features/rate-coach";
import { RedFlagCheck, RedFlagPanel, RedFlagReport } from "@/features/report-red-flag";
import { ROUTES } from "@/shared/config";
import { useSubmit } from "@/shared/lib";
import { Button, ButtonLink, LoadError } from "@/shared/ui";
import type { RideContext } from "../model/types";
import { type SendResult, useChat } from "../model/use-chat";
import { Composer } from "./Composer";
import { EmptyChat } from "./EmptyChat";
import { MessageRow } from "./MessageRow";
import { ProposalCard } from "./ProposalCard";

/** ?ride=<id>&tanggal=<hari> dari halaman ride (FR-INS-05). */
function readRide(params: URLSearchParams): RideContext | null {
  const [id, date] = [params.get("ride"), params.get("tanggal")];
  return id && /^\d{1,18}$/.test(id) && date && !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) ? { id, date } : null;
}

function OlderButton({ onLoad }: { onLoad: () => Promise<void> }) {
  const { pending, submit, message } = useSubmit(onLoad);
  return <div className="flex flex-col items-start gap-2">{message && <p role="alert" className="text-danger">{message}</p>}<Button variant="teks" onClick={submit} pendingLabel={pending && "Memuat…"}>Tampilkan yang lebih lama</Button></div>;
}

const scrollToEnd = () => window.scrollTo(0, document.documentElement.scrollHeight);

const NEAR_END_PX = 200;
const isNearEnd = () => document.documentElement.scrollHeight - window.scrollY - window.innerHeight < NEAR_END_PX;

/** Obrolan dengan coach (FR-CHT-01, UF-07). */
export function ChatView() {
  const [ride, setRide] = useState(readRide(useSearchParams()));
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  /** Pesan yang gagal kembali ke kotak tulis tanpa menimpa yang diketik sambil menunggu. */
  const restore = useCallback((result: SendResult) => {
    setText((typed) => [result.text, typed].filter(Boolean).join("\n"));
    setError(result.error);
  }, []);
  const chat = useChat(restore);
  const [announced, setAnnounced] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const { page, draft, held } = chat;
  const lastId = page?.messages.at(-1)?.id;
  const isRedFlagged = page?.locked === "bendera_merah";
  // Selama bendera merah, blok 112/119 di atas tidak boleh tergulir lewat saat layar dibuka.
  useEffect(() => { if (draft?.question || (lastId && !isRedFlagged)) scrollToEnd(); }, [lastId, isRedFlagged, draft?.question]);
  // Jawaban yang bertambah panjang hanya diikuti bila pengguna memang sedang di bawah.
  useEffect(() => { if (draft?.answer && isNearEnd()) scrollToEnd(); }, [draft?.answer]);

  if (chat.isFlagged) return <div className="mt-6 flex flex-col items-start gap-6"><RedFlagPanel takesFocus /><ButtonLink href={ROUTES.home}>Ke Hari ini</ButtonLink></div>;
  if (!page) return <div className="mt-6">{chat.loadError ? <LoadError message={chat.loadError.message} onRetry={chat.retry} /> : <div role="status" aria-label="Memuat" className="h-72 border border-rule bg-field" />}</div>;

  async function finish(sending: Promise<SendResult>) {
    setError(null);
    setText("");
    setAnnounced("Coach sedang menulis…");
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true })); // tombol yang ditekan nonaktif atau hilang
    const result = await sending;
    restore(result);
    setAnnounced(result.isAnswered ? "Jawaban coach sudah tampil." : "");
  }
  function submit() {
    const message = text.trim();
    if (!message) return inputRef.current?.focus();
    if (!draft) void finish(chat.send({ message, ride }));
  }
  async function loadOlder() {
    await chat.loadOlder();
    listRef.current?.focus({ preventScroll: true }); // tombolnya hilang di halaman terakhir
  }
  function detachRide() {
    setRide(null);
    inputRef.current?.focus();
  }
  function pick(example: string) {
    setText(example);
    inputRef.current?.focus();
  }

  const hasOpenCard = page.messages.some(({ cards }) => cards.some(({ status }) => status === "pending"));
  return (
    <div className="mt-6 flex flex-col gap-6">
      {isRedFlagged ? <RedFlagPanel /> : <RedFlagReport onReported={async () => chat.flag()} />}
      {page.messages.length === 0 && !draft && !held && <EmptyChat onPick={pick} />}
      {page.hasMore && <OlderButton onLoad={loadOlder} />}
      {(page.messages.length > 0 || draft) && (
        <ol ref={listRef} tabIndex={-1} aria-label="Obrolan" className="border border-rule outline-none [&_a]:scroll-mb-48 [&_button]:scroll-mb-48">
          {page.messages.map(({ id, role, kind, content, health, ride: about, cards, rating }) => (
            <MessageRow key={id} author={role} text={content} health={health} ride={role === "user" ? about : null} memories={chat.memories[id]}>
              {cards.map((card) => <ProposalCard key={card.id} card={card} onDecided={(status) => chat.settleCard(card.id, status)} />)}
              {role === "assistant" && kind !== "penolakan" && <div className="mt-2"><RateCoach targetType="chat_message" targetId={id} saved={rating} /></div>}
            </MessageRow>
          ))}
          {draft && !draft.isSaved && <MessageRow author="user" text={draft.question} ride={draft.ride} />}
          {(draft || chat.isAwaiting) && <MessageRow author="assistant" text={draft?.answer || "Coach sedang menulis…"} />}
        </ol>
      )}
      <p role="status" className="sr-only">{announced}</p>
      {held ? <RedFlagCheck onConfirmed={chat.flag} onDenied={() => void finish(chat.send(held, true))} />
        : <Composer inputRef={inputRef} text={text} onText={setText} ride={ride} onDetachRide={detachRide} error={error} busy={draft !== null} isQuiet={hasOpenCard} onSend={submit} />}
    </div>
  );
}
