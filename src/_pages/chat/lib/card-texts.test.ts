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

test("setelah diputuskan menjadi satu baris hasil", () => {
  expect(describeOutcome(t, move(null, "accepted"))).toBe("Disetujui: geser sesi, Kam, 24 Des menjadi Jum, 25 Des.");
  expect(describeOutcome(t, move(null, "expired"))).toBe("Usulan ini sudah tidak berlaku.");
  expect(describeOutcome(t, { id: "1", status: "rejected", kind: "jeda", payload: {} })).toBe("Usulan ditolak. Programmu tetap.");
});
