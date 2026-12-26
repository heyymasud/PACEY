"use client";

import { type MouseEvent, type SyntheticEvent, useEffect, useLayoutEffect, useRef, useState } from "react";

const SWIPE_CLOSE_PX = 96;
const FLICK_PX_PER_MS = 0.6;

/** Tombol yang sedang memproses (Button `pendingLabel`): hasilnya ditunggu dulu, supaya galatnya tidak hilang bersama lembarnya. */
const isBusy = (dialog: HTMLElement) => dialog.querySelector("button[aria-disabled=true]") !== null;

/** Tarik ke bawah untuk menutup: dari mana saja, asal isi yang disentuh sedang di puncak gulirannya. */
function watchSwipe(dialog: HTMLElement, onSwipe: () => void): () => void {
  let startY = 0, startX = 0, startedAt = 0, offset = 0, state: "diam" | "ragu" | "tarik" = "diam";
  const reset = () => { state = "diam"; offset = 0; dialog.style.translate = ""; dialog.style.transition = ""; };
  const onStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    const scroller = (event.target as HTMLElement).closest("[data-scroll]");
    if (event.touches.length !== 1 || !touch || (scroller && scroller.scrollTop > 0)) return reset();
    startY = touch.clientY; startX = touch.clientX; startedAt = event.timeStamp; state = "ragu";
  };
  const onMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (state === "diam" || !touch) return;
    const dy = touch.clientY - startY;
    if (state === "ragu") {
      if (dy < 0 || Math.abs(touch.clientX - startX) > Math.abs(dy)) { state = "diam"; return; }
      if (dy < 6) return;
      state = "tarik";
    }
    if (event.cancelable) event.preventDefault();
    offset = Math.max(0, dy);
    dialog.style.transition = "none";
    dialog.style.translate = `0 ${offset}px`;
  };
  const onEnd = (event: TouchEvent) => {
    const shouldClose = state === "tarik" && (offset > SWIPE_CLOSE_PX || (offset > 24 && offset / (event.timeStamp - startedAt) > FLICK_PX_PER_MS));
    reset();
    if (shouldClose) onSwipe();
  };
  dialog.addEventListener("touchstart", onStart, { passive: true });
  dialog.addEventListener("touchmove", onMove, { passive: false });
  dialog.addEventListener("touchend", onEnd);
  dialog.addEventListener("touchcancel", reset);
  return () => {
    dialog.removeEventListener("touchstart", onStart);
    dialog.removeEventListener("touchmove", onMove);
    dialog.removeEventListener("touchend", onEnd);
    dialog.removeEventListener("touchcancel", reset);
  };
}

/** Keyboard HP: tingginya masuk ke --keyboard, supaya lembar di dasar layar naik di atasnya (iOS tidak mengecilkan layar). */
function watchKeyboard(dialog: HTMLElement): () => void {
  const view = window.visualViewport;
  if (!view) return () => {};
  const update = () => {
    const height = Math.max(0, window.innerHeight - view.height - view.offsetTop);
    dialog.style.setProperty("--keyboard", `${view.scale > 1 ? 0 : height}px`);
    if (height > 0 && dialog.contains(document.activeElement)) document.activeElement?.scrollIntoView({ block: "nearest" });
  };
  update();
  view.addEventListener("resize", update);
  view.addEventListener("scroll", update);
  return () => { view.removeEventListener("resize", update); view.removeEventListener("scroll", update); };
}

type ModalOptions = { open: boolean; /** Esc, tombol kembali Android, ketuk luar, tarik ke bawah, tombol tutup. */ onDismiss: () => void; canSwipe?: boolean };

/** `<dialog>` modal bawaan: fokus terkurung dan kembali ke pembukanya, Esc dan tombol kembali Android lewat `cancel`. Isinya tetap terpasang sampai gerak menutupnya selesai. */
export function useModal({ open, onDismiss, canSwipe = false }: ModalOptions) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const [isRendered, setIsRendered] = useState(open);
  if (open && !isRendered) setIsRendered(true);

  const dismiss = () => { if (ref.current && !isBusy(ref.current)) onDismiss(); };
  const latestDismiss = useRef(dismiss);
  useEffect(() => { latestDismiss.current = dismiss; });

  // Menutup di layout effect, membuka di effect: saat satu lembar berganti lembar lain, fokus kembali ke pembukanya dulu.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (open || !dialog?.open) return;
    dialog.close();
    void Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished)).then(() => { if (!dialog.open) setIsRendered(false); });
  }, [open]);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    if (!dialog.open) dialog.showModal();
    // Ke judulnya, bukan isian pertama: keyboard HP tidak langsung menutupi separuh layar.
    dialog.querySelector<HTMLElement>("[data-modal-title]")?.focus();
    const stopKeyboard = watchKeyboard(dialog);
    const stopSwipe = canSwipe ? watchSwipe(dialog, () => latestDismiss.current()) : undefined;
    return () => { stopKeyboard(); stopSwipe?.(); };
  }, [open, canSwipe]);

  return {
    isRendered,
    dismiss,
    dialogProps: {
      ref,
      // `cancel` dan `close` juga datang dari pemilih file dan dialog di dalamnya: hanya milik sendiri yang dihitung.
      onCancel: (event: SyntheticEvent<HTMLDialogElement>) => { if (event.target !== event.currentTarget) return; event.preventDefault(); dismiss(); },
      onClose: (event: SyntheticEvent<HTMLDialogElement>) => {
        if (event.target !== event.currentTarget || !open) return;
        // Android menutup paksa saat tombol kembali ditekan dua kali: selama mengirim, dibuka lagi.
        if (isBusy(event.currentTarget)) event.currentTarget.showModal();
        else onDismiss();
      },
      onPointerDown: (event: MouseEvent<HTMLDialogElement>) => { pressedOutside.current = event.target === event.currentTarget; },
      onClick: (event: MouseEvent<HTMLDialogElement>) => { if (pressedOutside.current && event.target === event.currentTarget) dismiss(); },
    },
  };
}
