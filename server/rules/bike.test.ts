import { expect, test } from "vitest";
import { type Bike, pickBike } from "./bike";

const BIKES: Bike[] = [{ id: "1", name: "Harian", kind: "harian", weightKg: 15 }, { id: "2", name: "Road", kind: "road", weightKg: 9 }, { id: "3", name: "MTB", kind: "mtb", weightKg: null }];
const pick = (values: Partial<Parameters<typeof pickBike>[1]>) => pickBike(BIKES, { chosenId: null, lastId: null, rideKind: "road", ...values })?.name ?? null;

test("pilihan pengguna menang, lalu pilihan terakhir, lalu jenis yang cocok", () => {
  expect([pick({}), pick({ rideKind: "mtb" }), pick({ rideKind: "lainnya" }), pick({ rideKind: null })]).toEqual(["Road", "MTB", "Harian", "Road"]);
  expect([pick({ lastId: "1" }), pick({ lastId: "1", chosenId: "3" })]).toEqual(["Harian", "MTB"]);
});
test("tidak ada yang cocok → kosong; sepeda yang sudah dihapus diabaikan", () => {
  expect(pick({ rideKind: "gravel" })).toBeNull();
  expect(pick({ chosenId: "99" })).toBe("Road");
  expect(pickBike([], { chosenId: null, lastId: null, rideKind: "road" })).toBeNull();
});
