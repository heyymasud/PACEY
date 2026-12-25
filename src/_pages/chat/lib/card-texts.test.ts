import { expect, test } from "vitest";
import type { ChatCard } from "../model/types";
import { describeCard, describeOutcome } from "./card-texts";
import { createT } from "@/shared/i18n";

const t = createT("id");

const move = (swapKind: "tempo" | "istirahat" | null, status: ChatCard["status"] = "pending"): ChatCard => ({ id: "1", status, kind: "geser", payload: { sessionId: "2", from: { kind: "endurance", durationMin: 60, date: "2026-12-24" }, to: { date: "2026-12-25", swapKind } } });

test("geser menyebut hari asal, tujuan, dan sesi yang bertukar", () => {
  expect(describeCard(t, move("tempo"))).toEqual({ title: "Geser sesi", from: "Kam, 24 Des", to: "Jum, 25 Des", reason: "Endurance santai 60 menit. Bertukar hari dengan Tempo." });
  expect(describeCard(t, move("istirahat")).reason).toBe("Endurance santai 60 menit.");
});

test("usulan event menyebut tanggal, jarak, dan perannya", () => {
  const card: ChatCard = { id: "1", status: "pending", kind: "event", payload: { name: "Gran Fondo Uji", date: "2027-03-14", kind: "gran_fondo", distanceKm: 100, elevationM: null, isMain: true } };
  expect(describeCard(t, card)).toEqual({ title: "Catat event", from: "Belum dicatat", to: "Gran Fondo Uji, Minggu, 14 Maret 2027", reason: "Gran fondo 100 km. Program akan menyiapkanmu untuk event ini." });
  expect(describeOutcome(t, { ...card, status: "accepted" })).toBe("Event dicatat: Gran Fondo Uji. Lihat kesiapanmu di halaman Event.");
});

test("setelah diputuskan menjadi satu baris hasil", () => {
  expect(describeOutcome(t, move(null, "accepted"))).toBe("Disetujui: geser sesi, Kam, 24 Des menjadi Jum, 25 Des.");
  expect(describeOutcome(t, move(null, "expired"))).toBe("Usulan ini sudah tidak berlaku.");
  expect(describeOutcome(t, { id: "1", status: "rejected", kind: "jeda", payload: {} })).toBe("Usulan ditolak. Programmu tetap.");
});
