import { expect, test } from "vitest";
import { eveningMessage, type MorningFacts, morningMessage, safetyMessage } from "./daily-message";
import type { RideWeather } from "./weather";

const sky: RideWeather = { tempC: 27, heatIndexC: 30, windKmh: 6, rain: "tidak", desc: "Berawan", aqi: 60 };
const clear = { weather: sky, problems: [], proposal: null };
const tempo = { kind: "tempo" as const, durationMin: 60 };
const rest = { kind: "istirahat" as const, durationMin: 0 };
const morning = (facts: Partial<MorningFacts> = {}) => morningMessage({ session: tempo, rideTime: "05:30", alert: null, moved: [], weather: clear, ...facts });
const alert = { level: "kuning" as const, overridden: false, seeDoctor: false };

test("BR-NTF-04: hari biasa satu pesan rutin; istirahat tanpa perubahan tidak dikirim", () => {
  expect(morning()).toEqual({ title: "Sesi hari ini", body: "Tempo 60 menit, jam 05.30. Cuaca: berawan, 27°C. Sumber: BMKG.", routine: true });
  expect(morning({ session: rest })).toBeNull();
  expect(morning({ session: null })).toBeNull();
});

test("urutannya peringatan, lalu pemindahan, lalu cuaca", () => {
  const moved = [{ session: tempo, to: "2026-12-24" }];
  const storm = { weather: { ...sky, rain: "petir" as const }, problems: ["petir" as const], proposal: { type: "jam" as const, rideTime: "07:00" } };
  expect(morning({ alert, moved, weather: storm })?.title).toBe("Perhatian: jalani lebih ringan");
  expect(morning({ moved, weather: storm })?.title).toBe("Sesimu dipindah");
  expect(morning({ weather: storm })).toMatchObject({ title: "Petir di jam gowes hari ini", body: expect.stringContaining("Usulan: pindah ke jam 07.00.") });
  expect(morning({ session: rest, moved })?.body).toBe("Tempo 60 menit yang terlewat dipindah ke Kamis.");
});

test("Istirahat menyarankan dokter bila lama; pengabaian tidak diperingatkan lagi", () => {
  expect(morning({ session: rest, alert: { ...alert, level: "oranye", seeDoctor: true } })?.body).toContain("periksa ke dokter");
  expect(morning({ alert: { ...alert, overridden: true } })?.title).toBe("Sesi hari ini");
  expect(safetyMessage("oranye", rest).body).not.toContain("Sesi hari ini");
});

test("malam: tidak menyebut aman bila kualitas udara tidak terbaca", () => {
  expect(eveningMessage(tempo, "05:30", clear).title).toBe("Cuaca besok aman");
  expect(eveningMessage(tempo, "05:30", { ...clear, weather: { ...sky, aqi: null } })).toMatchObject({ title: "Sesi dan cuaca besok", body: expect.stringContaining("Kualitas udara belum tersedia.") });
});

test("hujan sedang tidak disebut deras, di judul maupun isinya", () => {
  const rainy = { weather: { ...sky, rain: "lebat" as const, desc: "Hujan Sedang" }, problems: ["hujan_lebat" as const], proposal: null };
  expect(eveningMessage(tempo, "05:30", rainy)).toMatchObject({ title: "Hujan di jam gowes besok", body: expect.stringContaining("Hujan sedang: tunda sampai reda.") });
});
