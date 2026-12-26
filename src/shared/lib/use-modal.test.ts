import type { MouseEvent, SyntheticEvent } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { useModal } from "./use-modal";

// Tanpa DOM: hanya aturan kapan boleh tertutup. Fokus, geser, dan geraknya diuji di browser.
vi.mock("react", () => ({
  useState: (initial: unknown) => [initial, vi.fn()],
  useRef: (current: unknown) => ({ current }),
  useEffect: vi.fn(),
  useLayoutEffect: vi.fn(),
}));

const onDismiss = vi.fn();
const showModal = vi.fn();
const dialog = (busy = false) => ({ querySelector: () => (busy ? {} : null), showModal });
function useOpen(busy = false) {
  const { dialogProps } = useModal({ open: true, onDismiss });
  const element = dialog(busy);
  Object.assign(dialogProps.ref, { current: element });
  const event = (target: unknown = element) => ({ target, currentTarget: element, preventDefault: vi.fn() });
  return { dialogProps, event };
}
beforeEach(() => { onDismiss.mockClear(); showModal.mockClear(); });

test("Esc menutup, kecuali selama mengirim", () => {
  const idle = useOpen();
  idle.dialogProps.onCancel(idle.event() as unknown as SyntheticEvent<HTMLDialogElement>);
  expect(onDismiss).toHaveBeenCalledOnce();
  const busy = useOpen(true);
  busy.dialogProps.onCancel(busy.event() as unknown as SyntheticEvent<HTMLDialogElement>);
  expect(onDismiss).toHaveBeenCalledOnce();
});

test("ditutup paksa oleh Android: selama mengirim dibuka lagi", () => {
  const { dialogProps, event } = useOpen(true);
  dialogProps.onClose(event() as unknown as SyntheticEvent<HTMLDialogElement>);
  expect(showModal).toHaveBeenCalledOnce();
  expect(onDismiss).not.toHaveBeenCalled();
});

test("cancel dari pemilih file di dalamnya tidak menutup lembar", () => {
  const { dialogProps, event } = useOpen();
  dialogProps.onCancel(event({}) as unknown as SyntheticEvent<HTMLDialogElement>);
  expect(onDismiss).not.toHaveBeenCalled();
});

test("ketuk luar menutup hanya bila tekanannya juga mulai di luar", () => {
  const { dialogProps, event } = useOpen();
  const outside = event() as unknown as MouseEvent<HTMLDialogElement>;
  dialogProps.onPointerDown(event({}) as unknown as MouseEvent<HTMLDialogElement>);
  dialogProps.onClick(outside);
  expect(onDismiss).not.toHaveBeenCalled();
  dialogProps.onPointerDown(outside);
  dialogProps.onClick(outside);
  expect(onDismiss).toHaveBeenCalledOnce();
});
