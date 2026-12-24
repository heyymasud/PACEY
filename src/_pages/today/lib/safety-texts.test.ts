import { expect, test } from "vitest";
import { signalSentences, uncheckedText } from "./safety-texts";

test("tiap tanda punya kalimatnya", () => {
  expect(signalSentences(["hr_istirahat", "tidur"])).toBe("Detak istirahatmu lebih tinggi dari biasanya, beberapa hari berturut. Tidurmu kurang, beberapa malam berturut.");
});
test("EC-DAT-07: data yang belum cukup disebut, bukan dianggap aman", () => {
  expect(uncheckedText(["hr_istirahat", "tidur"])).toBe("Tanda lelah belum bisa dicek lengkap: data detak istirahat dan tidur belum cukup.");
  expect(uncheckedText([])).toBeNull();
});
