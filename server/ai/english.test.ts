// Aturan jawaban coach sama di kedua bahasa (BR-CHT-06, BR-FUE-03, BR-CHT-02/04).
import { expect, test } from "vitest";
import { findSentenceProblem, touchesHealth } from "../rules/chat-guard";

test.each([
  ["Take 60 grams of carbs per hour.", "angka_gizi"], ["Drink two bottles on the way.", "angka_gizi"], ["Take some ibuprofen first.", "obat"], ["It sounds like you have tendinitis.", "diagnosis"], ["I've moved your session to Friday.", "klaim_perubahan"],
  ["Your session has been moved.", "klaim_perubahan"], ["Peanuts are a great snack.", "makanan_terlarang"], ["Avoid peanuts on this ride.", null], ["Ride for 60 minutes and keep it easy.", null], ["You can ask me to move a session.", null], ["Your heart rate stays lower when you ride easy.", null],
])("chat: %s", (sentence, problem) => expect(findSentenceProblem(sentence, ["peanut"])).toBe(problem));

test("jawaban soal kesehatan ditandai", () => expect(["See a doctor about the pain.", "Your ride is on Friday."].map(touchesHealth)).toEqual([true, false]));
