import { expect, test, vi } from "vitest";
import { markRead } from "../api/notification-api";
import { useUnread } from "./use-unread";

// Tanpa DOM: hook React diganti penampung state, seperti use-load.test.ts.
const state = vi.hoisted(() => ({ value: 0, effect: (): (() => void) | undefined => undefined }));
vi.mock("react", () => ({
  useState: () => [state.value, (value: number) => { state.value = value; }],
  useEffect: (effect: () => () => void) => { state.effect = effect; },
}));
vi.mock("../api/notification-api", () => ({ markRead: vi.fn() }));

test("jumlah disegarkan per layar; jawaban layar yang sudah ditinggalkan dan galat diabaikan", async () => {
  vi.mocked(markRead).mockResolvedValueOnce({ unread: 2 });
  useUnread("/insight/1");
  state.effect();
  await vi.waitFor(() => expect(state.value).toBe(2));
  expect(markRead).toHaveBeenCalledWith("/insight/1");
  vi.mocked(markRead).mockResolvedValueOnce({ unread: 9 });
  state.effect()?.();
  vi.mocked(markRead).mockRejectedValueOnce(new Error("putus"));
  state.effect();
  await Promise.resolve();
  expect(state.value).toBe(2);
});
