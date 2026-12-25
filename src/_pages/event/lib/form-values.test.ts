import { expect, test } from "vitest";
import type { EventDetail } from "../model/types";
import { readNumber, readStations, shorten } from "./form-values";

test("angka berkoma terbaca; yang bukan angka tidak hilang diam-diam", () => {
  expect(["101,4", " 60 ", "", "seratus"].map(readNumber)).toEqual([101.4, 60, "", "seratus"]);
});

test("km water station dipisah koma, spasi, atau titik koma", () => {
  expect(readStations("25, 60;80.5  90")).toEqual([25, 60, 80.5, 90]);
  expect(readStations(" ")).toEqual([]);
  expect(readStations("25, km60")).toEqual([25, "km60"]);
});

test("jarak lebih pendek: elevasi ikut menyusut, rute dan water station di luarnya dilepas", () => {
  const event: EventDetail["event"] = { id: "1", name: "Uji", date: "2027-01-12", daysUntil: 21, kind: "gran_fondo", distanceKm: 100, elevationM: 1000, isMain: true, waterStationsKm: [25, 90], route: { profile: [], climbs: [] }, safeFinish: true };
  expect(shorten(event, 65)).toMatchObject({ distanceKm: 65, elevationM: 650, waterStationsKm: [25], route: null, date: "2027-01-12" });
});
