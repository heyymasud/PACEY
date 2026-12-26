"use client";

import { ArrowDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { localDay } from "@/entities/training-day";
import { RedFlagCheck, RedFlagDialog, RedFlagPanel } from "@/features/report-red-flag";
import { ROUTES } from "@/shared/config";
import { ButtonLink, LoadError } from "@/shared/ui";
import { groupByDay } from "../lib/day-groups";
import type { RideContext } from "../model/types";
import { type SendResult, useChat } from "../model/use-chat";
import { useReadingPosition } from "../model/use-reading-position";
import { AnswerRating } from "./AnswerRating";
import { ChatHeader } from "./ChatHeader";
import { Composer } from "./Composer";
import { DaySection } from "./DaySection";
import { EmptyChat } from "./EmptyChat";
import { MessageRow } from "./MessageRow";
import { OlderLoader } from "./OlderLoader";
import { ProposalCard } from "./ProposalCard";
import { useT } from "@/shared/i18n";

/** ?ride=<id>&tanggal=<hari> dari halaman ride (FR-INS-05). */
function readRide(params: URLSearchParams): RideContext | null {
  const [id, date] = [params.get("ride"), params.get("tanggal")];
  return id && /^\d{1,18}$/.test(id) && date && !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) ? { id, date } : null;
}

/** Gelembung kiri dan kanan bergantian, seperti isinya nanti. */
function ChatSkeleton() {
  const t = useT();
  return (
    <div role="status" aria-label={t("Memuat")} className="flex flex-col gap-4">
      <div className="well ml-auto h-16 w-3/5 rounded-card rounded-br-lg" />
      <div className="glass h-32 w-[88%] rounded-bl-lg" />
      <div className="well ml-auto h-12 w-2/5 rounded-card rounded-br-lg" />
      <div className="glass h-24 w-4/5 rounded-bl-lg" />
    </div>
  );
}

/** Obrolan dengan coach (FR-CHT-01, UF-07). */
export function ChatView() {
  const t = useT();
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
  /** Jawaban yang sedang dinilai tidak dilipat saat jawaban baru datang: alasannya mungkin sedang ditulis. */
  const [ratedId, setRatedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const { page, draft, held } = chat;
  const messages = page?.messages ?? [];
  const firstId = messages[0]?.id;
  const isRedFlagged = page?.locked === "bendera_merah";
  const place = useReadingPosition({ listRef, firstId, lastId: messages.at(-1)?.id, isRedFlagged, question: draft?.question, answer: draft?.answer });

  const header = <ChatHeader hasDays={messages.length > 0 && !isRedFlagged && !chat.isFlagged}>{!isRedFlagged && !chat.isFlagged && <RedFlagDialog isCompact onReported={async () => chat.flag()} />}</ChatHeader>;
  if (chat.isFlagged) return <>{header}<div className="mt-3 flex flex-col items-start gap-6"><RedFlagPanel takesFocus /><ButtonLink href={ROUTES.home}>{t("Ke Hari ini")}</ButtonLink></div></>;
  if (!page) return <>{header}<div className="mt-3">{chat.loadError ? <LoadError message={chat.loadError.message} onRetry={chat.retry} /> : <ChatSkeleton />}</div></>;

  async function finish(sending: Promise<SendResult>) {
    setError(null);
    setAnnounced(t("Coach sedang menulis…"));
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true })); // tombol yang ditekan nonaktif atau hilang
    const result = await sending;
    restore(result);
    setAnnounced(result.isAnswered ? t("Jawaban coach sudah tampil.") : "");
  }
  function submit() {
    const message = text.trim();
    if (!message) return inputRef.current?.focus();
    if (draft) return;
    setText("");
    void finish(chat.send({ message, ride }));
  }
  const focusList = () => listRef.current?.focus({ preventScroll: true });
  function showLatest() {
    place.goToEnd();
    focusList(); // tombolnya hilang
  }
  function detachRide() {
    setRide(null);
    inputRef.current?.focus();
  }
  function pick(example: string) {
    setText(example);
    inputRef.current?.focus();
  }

  const latestAnswerId = messages.findLast(({ role, kind }) => role === "assistant" && kind !== "penolakan")?.id;
  const hasDraftRows = draft !== null || chat.isAwaiting;
  const days = groupByDay(messages);
  // Pesan yang sedang dikirim selalu milik hari ini, juga bila obrolan terakhirnya kemarin.
  const today = localDay(new Date());
  if (hasDraftRows && days.at(-1)?.day !== today) days.push({ day: today, messages: [] });
  return (
    <>
      {header}
      {/* Setinggi layar dikurangi kepala dan ruang navigasi: di obrolan kosong atau pendek, kotak tulis tetap di bawah. */}
      <div className="mt-1 flex min-h-[calc(100dvh-13.625rem-env(safe-area-inset-top))] flex-col gap-6 lg:min-h-[calc(100dvh-9.125rem)]">
        {isRedFlagged && <RedFlagPanel />}
        {days.length === 0 && !held && <EmptyChat onPick={pick} />}
        {days.length > 0 && (
          <section ref={listRef} tabIndex={-1} aria-label={t("Obrolan")} className="flex flex-col gap-4 outline-none [overflow-anchor:none] [&_:is(a,button,summary)]:scroll-mt-32 [&_:is(a,button,summary)]:scroll-mb-34 lg:[&_:is(a,button,summary)]:scroll-mb-56">
            {page.hasMore && <OlderLoader firstId={firstId} isAutomatic={place.isPlaced && !isRedFlagged} onLoad={() => chat.loadOlder(place.hold)} onFocusLost={focusList} />}
            {days.map(({ day, messages: sameDay }, i) => (
              <DaySection key={day} day={day}>
                {sameDay.map((message) => {
                  const isOpen = message.id === latestAnswerId || message.id === ratedId;
                  const rating = message.role === "assistant" && message.kind !== "penolakan" && <AnswerRating isCompact={!isOpen} message={message} onStart={() => setRatedId(message.id)} onSaved={(value) => chat.settleRating(message.id, value)} />;
                  return (
                  <MessageRow key={message.id} foot={!isOpen && rating} after={isOpen && rating} id={message.id} createdAt={message.createdAt} author={message.role} text={message.content} health={message.health} ride={message.role === "user" ? message.ride : null} memories={chat.memories[message.id]}>
                    {message.cards.map((card) => <ProposalCard key={card.id} card={card} onDecided={(status) => chat.settleCard(card.id, status)} />)}
                  </MessageRow>
                  );
                })}
                {i === days.length - 1 && draft && !draft.isSaved && <MessageRow author="user" text={draft.question} ride={draft.ride} />}
                {i === days.length - 1 && hasDraftRows && <MessageRow author="assistant" text={draft?.answer ?? ""} isWriting={!draft?.answer} />}
              </DaySection>
            ))}
          </section>
        )}
        <p role="status" className="sr-only">{announced}</p>
        {chat.loadError && <LoadError message={chat.loadError.message} onRetry={chat.retry} />}
        {held ? <RedFlagCheck onConfirmed={chat.flag} onDenied={() => void finish(chat.send(held, true))} /> : <>
          {/* Lebih tinggi selama "Ke terbaru" tampil, supaya tombolnya tidak menutup pesan. */}
          <div aria-hidden className={`bottom-fade pointer-events-none fixed inset-0 z-5 ${place.isAway ? "[--fade-extra:6.25rem]" : ""}`} />
          <Composer inputRef={inputRef} text={text} onText={setText} ride={ride} onDetachRide={detachRide} error={error} quota={page.quota} busy={draft !== null} onSend={submit}>
            {place.isAway && <button type="button" onClick={showLatest} className="key inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold hover:underline"><ArrowDown aria-hidden size={20} />{place.hasNew ? t("Ada pesan baru") : t("Ke terbaru")}</button>}
          </Composer>
        </>}
      </div>
    </>
  );
}
