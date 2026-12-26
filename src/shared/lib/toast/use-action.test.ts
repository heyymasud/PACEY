import { expect, test, vi } from "vitest";
import { dismissToast, readToast } from "./toast";
import { useAction } from "./use-action";

vi.mock("../../i18n", () => ({ useT: () => (text: string) => text }));
vi.mock("react", () => ({ useState: (initial: unknown) => [initial, vi.fn()] }));

test("berhasil dengan teks = toast; tanpa teks = diam", async () => {
  await useAction(async () => "Tersimpan.").run();
  expect(readToast()).toMatchObject({ text: "Tersimpan.", tone: "berhasil" });
  await useAction(async () => {}).run();
  expect(readToast()).toBeNull();
});

test("gagal = toast menetap; Coba lagi mengulang dengan argumen yang sama", async () => {
  const action = vi.fn<(id: number) => Promise<string>>().mockRejectedValueOnce(new Error("putus")).mockResolvedValueOnce("Beres.");
  await useAction(action).run(7);
  expect(readToast()).toMatchObject({ text: "putus", tone: "gagal" });
  readToast()?.action?.onAction();
  await vi.waitFor(() => expect(readToast()?.text).toBe("Beres."));
  expect(action.mock.calls).toEqual([[7], [7]]);
  dismissToast();
});
