import { expect, test } from "vitest";
import type { ChatCard, Message, MessagePage } from "../model/types";
import { findOutcome, isAwaitingReply, mergeLatest, setCardStatus } from "./message-list";

const NOW = Date.parse("2026-12-24T00:01:00Z");
const card: ChatCard = { id: "9", status: "pending", kind: "jeda", payload: {} };
const message = (id: string, values: Partial<Message> = {}): Message => ({ id, role: "assistant", kind: "biasa", content: id, health: false, createdAt: "2026-12-24T00:00:00Z", ride: null, cards: [], rating: null, ...values });
const page = (messages: Message[], hasMore = false): MessagePage => ({ locked: null, hasMore, messages });
const idsOf = ({ messages }: MessagePage) => messages.map(({ id }) => id);

test("muat ulang: halaman lama tetap, yang terbaru diganti, pesan sementara hilang", () => {
  const merged = mergeLatest(page([message("8"), message("9"), message("10"), message("11-tanya")], true), page([message("10"), message("12")]));
  expect(idsOf(merged)).toEqual(["8", "9", "10", "12"]);
  expect(merged.hasMore).toBe(true);
  expect(mergeLatest(page([message("10")], false), page([message("10")], true)).hasMore).toBe(true);
  expect(idsOf(mergeLatest(null, page([])))).toEqual([]);
});

test("kartu di halaman lama ikut berubah setelah diputuskan", () => {
  const decided = setCardStatus(page([message("1", { cards: [card, { ...card, id: "10" }] }), message("2")]), "9", "accepted");
  expect(decided.messages[0]?.cards.map(({ status }) => status)).toEqual(["accepted", "pending"]);
});

test("pertanyaan tanpa jawaban ditunggu, tetapi tidak selamanya", () => {
  expect(isAwaitingReply(page([message("1", { role: "user" })]), NOW)).toBe(true);
  expect(isAwaitingReply(page([message("1", { role: "user" })]), NOW + 60_000)).toBe(false);
  expect(isAwaitingReply(page([message("1", { role: "user", kind: "bendera_merah" })]), NOW)).toBe(false);
  expect(isAwaitingReply(page([message("1", { role: "user" }), message("2")]), NOW)).toBe(false);
});

test("koneksi putus: pesan yang sudah tersimpan tidak diminta dikirim lagi", () => {
  expect(findOutcome("5", page([message("5")]))).toBe("tidak_tersimpan");
  expect(findOutcome(undefined, page([]))).toBe("tidak_tersimpan");
  expect(findOutcome("9", page([message("9"), message("10", { role: "user" })]))).toBe("tersimpan");
  expect(findOutcome("9", page([message("10", { role: "user", kind: "bendera_merah" })]))).toBe("bendera_merah");
});
