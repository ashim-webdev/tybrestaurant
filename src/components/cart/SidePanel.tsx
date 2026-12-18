"use client";
/**
 * SIDE PANEL — the right-hand drawer used by the cart and the dish details.
 * Slides in over a dimmed page; Escape, the backdrop or × closes it. While
 * open the page behind doesn't scroll, and focus goes back to whatever opened
 * it when it closes.
 */
import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  label: string;
  /** Header content left of the × button. Omit for a floating × only. */
  header?: React.ReactNode;
  children: React.ReactNode;
};

export default function SidePanel({ open, onClose, label, header, children }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.({ preventScroll: true });
    };
  }, [open]);

  const close = (
    <button
      ref={closeRef}
      type="button"
      onClick={onClose}
      aria-label="Close"
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-2xl leading-none text-cocoa transition hover:bg-cocoa/5 ${
        header ? "ml-auto" : "absolute right-4 top-4 z-10 bg-white/85 shadow-[0_2px_8px_rgba(74,36,22,0.12)] hover:bg-white"
      }`}
    >
      ×
    </button>
  );

  return (
    <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-cocoa/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-[#F4F1EC] shadow-[-12px_0_40px_rgba(74,36,22,0.18)] transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {header ? (
          <header className="flex items-center gap-3 border-b border-cocoa/10 px-5 py-4">
            {header}
            {close}
          </header>
        ) : (
          close
        )}
        {children}
      </aside>
    </div>
  );
}
