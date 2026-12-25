import { expect, test } from "vitest";
import { signalSentences, uncheckedText } from "./safety-texts";
import { createT } from "@/shared/i18n";

const t = createT("id");

test("tiap tanda punya kalimatnya", () => {
  expect(signalSentences(t, ["hr_istirahat", "tidur"])).toBe("Detak istirahatmu lebih tinggi dari biasanya, beberapa hari berturut. Tidurmu kurang, beberapa malam berturut.");
});
test("EC-DAT-07: data yang belum cukup disebut, bukan dianggap aman", () => {
  expect(uncheckedText(t, ["hr_istirahat", "tidur"])).toBe("Tanda lelah belum bisa dicek lengkap: data detak istirahat dan tidur belum cukup.");
  expect(uncheckedText(t, [])).toBeNull();
});
