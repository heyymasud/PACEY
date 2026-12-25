import { describe, expect, test } from "vitest";
import type { ChatCard, Message, MessagePage } from "../model/types";
import { decideRecovery, findAwaited, mergeLatest, setCardStatus } from "./message-list";

const NOW = Date.parse("2026-12-24T00:01:00Z");
const card: ChatCard = { id: "9", status: "pending", kind: "jeda", payload: {} };
const message = (id: string, values: Partial<Message> = {}): Message => ({ id, role: "assistant", kind: "biasa", content: id, health: false, createdAt: "2026-12-24T00:00:00Z", ride: null, cards: [], rating: null, ...values });
const page = (messages: Message[], hasMore = false): MessagePage => ({ locked: null, hasMore, quota: { limit: 20, remaining: 20 }, messages });
const idsOf = ({ messages }: MessagePage) => messages.map(({ id }) => id);

test("muat ulang: halaman lama tetap, yang terbaru diganti, pesan sementara hilang", () => {
  const merged = mergeLatest(page([message("8"), message("9"), message("10"), message("11-tanya")], true), page([message("10"), message("12")]));
  expect(idsOf(merged)).toEqual(["8", "9", "10", "12"]);
  expect(merged.hasMore).toBe(true);
  expect(mergeLatest(page([message("10")], false), page([message("10")], true)).hasMore).toBe(true);
  expect(idsOf(mergeLatest(null, page([])))).toEqual([]);
});

test("terlalu banyak pesan baru sejak terakhir dimuat: tidak menyambung dengan celah", () => {
  const merged = mergeLatest(page([message("8"), message("9")], false), page([message("40"), message("41")], true));
  expect(idsOf(merged)).toEqual(["40", "41"]);
  expect(merged.hasMore).toBe(true);
});

test("kartu di halaman lama ikut berubah setelah diputuskan", () => {
  const decided = setCardStatus(page([message("1", { cards: [card, { ...card, id: "10" }] }), message("2")]), "9", "accepted");
  expect(decided.messages[0]?.cards.map(({ status }) => status)).toEqual(["accepted", "pending"]);
});

test("pertanyaan tanpa jawaban ditunggu, tetapi tidak selamanya", () => {
  expect(findAwaited(page([message("1", { role: "user" })]), NOW)?.id).toBe("1");
  expect(findAwaited(page([message("1", { role: "user" })]), NOW + 60_000)).toBeNull();
  expect(findAwaited(page([message("1", { role: "user", kind: "bendera_merah" })]), NOW)).toBeNull();
  expect(findAwaited(page([message("1", { role: "user" }), message("2")]), NOW)).toBeNull();
});

describe("koneksi putus", () => {
  const asked = message("10", { role: "user" });
  const base = { latest: page([message("9")]), lastId: "9", waitedMs: 0, wasSaved: false };
  test.each([
    ["server belum terhubung: jangan mengira pesannya hilang", { latest: null }, "menunggu"],
    ["server tidak terhubung terlalu lama", { latest: null, waitedMs: 90_000 }, "tidak_diketahui"],
    ["belum ada di server, mungkin sedang disimpan", {}, "menunggu"],
    ["tidak pernah sampai", { waitedMs: 4_000 }, "hilang"],
    ["sudah sampai lalu dihapus karena AI gagal atau gejalanya perlu ditanyakan", { wasSaved: true }, "hilang"],
    ["masih dijawab", { latest: page([message("9"), asked]) }, "menunggu"],
    ["tidak pernah dijawab", { latest: page([asked]), waitedMs: 90_000 }, "tidak_diketahui"],
    ["sudah dijawab", { latest: page([asked, message("11")]) }, "terjawab"],
    ["bendera merah tetap membuka layar 112/119", { latest: page([message("10", { role: "user", kind: "bendera_merah" })]) }, "bendera_merah"],
    ["obrolan pertama", { lastId: undefined, latest: page([asked, message("11")]) }, "terjawab"],
  ])("%s", (_, values, outcome) => expect(decideRecovery({ ...base, ...values })).toBe(outcome));
});
