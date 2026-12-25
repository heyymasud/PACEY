import { expect, it } from "vitest";
import type { WeatherCard } from "@/entities/training-day";
import type { WeatherView } from "@/entities/weather";
import { cardWarning } from "./card-warning";
import { createT } from "@/shared/i18n";

const t = createT("id");

const DATE = "2026-12-24";
const card: WeatherCard = { id: "1", title: "Hujan di jam gowes hari ini", reason: "", from: { kind: "tempo", durationMin: 40, date: DATE, rideTime: "16:00" }, to: { type: "jam", rideTime: "14:00" } };
const weather: WeatherView = { available: true, rideTime: "16:00", tempC: 27, heatIndexC: 30, windKmh: 9, desc: "Hujan Sedang", aqi: 60, level: "tunda", tip: "Hujan sedang: tunda sampai reda." };

it("menyatukan larangan dengan usulan untuk sesi yang sama", () => {
  expect(cardWarning(t, card, weather, DATE)).toMatchObject({ level: "tunda", title: "Jangan berangkat jam\u00a016.00", detail: weather.tip });
});

it("tidak memakai cuaca hari ini untuk usulan besok, jam lain, atau jam yang sudah lewat", () => {
  expect(cardWarning(t, { ...card, from: { ...card.from, date: "2026-12-25" } }, weather, DATE)).toBeNull();
  expect(cardWarning(t, card, { ...weather, rideTime: "15:00" }, DATE)).toBeNull();
  expect(cardWarning(t, card, { ...weather, level: null }, DATE)).toBeNull();
  expect(cardWarning(t, card, { ...weather, level: "aman", tip: null }, DATE)).toBeNull();
  expect(cardWarning(t, null, weather, DATE)).toBeNull();
});
