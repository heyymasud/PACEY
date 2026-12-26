import { beforeEach, expect, test, vi } from "vitest";
import { useSubmit } from "./use-submit";

vi.mock("../i18n", () => ({ useT: () => (text: string | undefined) => text }));
// Tanpa DOM: hook React diganti penampung sederhana, sama seperti use-load.test.ts.
const state = vi.hoisted(() => ({ values: [] as unknown[], next: 0, effects: [] as (() => void)[] }));
const keep = vi.hoisted(() => (initial: unknown) => {
  const index = state.next++;
  if (index >= state.values.length) state.values.push(initial);
  return index;
});
vi.mock("react", () => ({
  useState: (initial: unknown) => {
    const index = keep(initial);
    return [state.values[index], (value: unknown) => { state.values[index] = value; }];
  },
  useRef: (initial: unknown) => state.values[keep({ current: initial })],
  useEffect: (effect: () => void) => { state.effects.push(effect); },
}));

const beginRender = () => { state.next = 0; state.effects = []; };
const useRender = (action: () => Promise<unknown>) => { beginRender(); return useSubmit(action); };
const invalid = () => Promise.reject(Object.assign(new Error("Data tidak valid."), { fields: { name: ["Isi nama."] } }));
beforeEach(() => { state.values = []; });

test("proses menyala selama aksi berjalan; galat lama hilang saat dikirim ulang", async () => {
  const action = vi.fn().mockRejectedValueOnce(new Error("putus")).mockResolvedValueOnce(undefined);
  const preventDefault = vi.fn();
  const first = useRender(action).submit({ preventDefault });
  expect(preventDefault).toHaveBeenCalledOnce();
  expect(useRender(action)).toMatchObject({ pending: true, message: null });
  await first;
  expect(useRender(action)).toMatchObject({ pending: false, message: "putus" });
  const second = useRender(action).submit();
  expect(useRender(action)).toMatchObject({ pending: true, message: null });
  await second;
  expect(useRender(action)).toMatchObject({ pending: false, message: null });
});

test("galat per field tampil di field-nya dan field salah pertama difokus", async () => {
  const focus = vi.fn();
  const querySelector = vi.fn(() => ({ focus }));
  const { formRef, submit } = useRender(invalid);
  Object.assign(formRef, { current: { querySelector } });
  await submit();
  const after = useRender(invalid);
  expect([after.fieldError("name"), after.fieldError("lain"), after.message]).toEqual(["Isi nama.", undefined, null]);
  state.effects[0]?.();
  expect(querySelector).toHaveBeenCalledWith("[aria-invalid=true], [data-invalid]");
  expect(focus).toHaveBeenCalledOnce();
});

test("tanpa formRef, galat per field tetap tampil sebagai pesan umum; yang dilempar bukan Error diberi pesan bawaan", async () => {
  await useRender(invalid).submit();
  expect(useRender(invalid).message).toBe("Data tidak valid.");
  const odd = () => Promise.reject("aneh");
  await useRender(odd).submit();
  expect(useRender(odd).message).toBe("Terjadi kesalahan. Coba lagi.");
});
