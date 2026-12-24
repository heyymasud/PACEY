import { expect, test } from "vitest";
import { decideStart, findPlace } from "./reading-place";

test("pesan yang dibaca = yang teratas di bawah baris lengket", () => {
  expect(findPlace([{ id: "1", top: -200, bottom: 100 }, { id: "2", top: 130, bottom: 200 }, { id: "3", top: 210, bottom: 300 }])).toEqual({ id: "2", top: 130 });
  expect(findPlace([])).toBeNull();
});

test("bendera merah selalu dibuka dari atas, juga bila ada posisi tersimpan", () => {
  const kept = { id: "2", top: 50 };
  expect(decideStart({ isRedFlagged: true, kept, ids: ["2"] })).toBe("atas");
  expect(decideStart({ isRedFlagged: false, kept, ids: ["1", "2"] })).toBe("tersimpan");
  expect(decideStart({ isRedFlagged: false, kept, ids: ["9"] })).toBe("terbaru");
  expect(decideStart({ isRedFlagged: false, kept: null, ids: ["9"] })).toBe("terbaru");
});
