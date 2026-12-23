import { expect, test } from "vitest";
import { assessPain } from "./pain";

test("BR-SAF-06: tajam, bengkak, atau lebih dari 7 hari → dokter dan jeda", () => {
  for (const report of [{ character: "tajam", durationDays: 1, swelling: false }, { character: "pegal", durationDays: 1, swelling: true }, { character: "pegal", durationDays: 8, swelling: false }] as const) {
    expect(assessPain(report, 7)).toMatchObject({ action: "jeda", seeDoctor: true, message: expect.stringContaining("dokter atau fisioterapis") });
  }
});

test("BR-SAF-06: pegal tepat 7 hari tanpa bengkak → sesi diringankan", () => {
  expect(assessPain({ character: "pegal", durationDays: 7, swelling: false }, 7)).toMatchObject({ action: "ringankan", seeDoctor: false });
});
