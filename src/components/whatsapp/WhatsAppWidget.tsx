"use client";
/**
 * WHATSAPP WIDGET — a green chat button fixed to the bottom-right corner.
 * Tapping it opens a small chat-style card with a greeting and quick-start
 * messages; each opens WhatsApp (app or web) with that message typed in,
 * ready to send to the business number in menu.ts.
 *
 * `topics` replaces the default quick messages (the order page passes ones
 * that mention the order code). `raised` lifts it above the checkout's
 * sticky "Place order" bar on phones.
 */
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { brand, whatsappLink } from "@/lib/menu";

const DEFAULT_TOPICS = [
  { label: "I'd like to place an order", text: "Hello Talent Yummy Bite, I'd like to place an order." },
  { label: "Do you deliver to my area?", text: "Hello Talent Yummy Bite, do you deliver to my area? I'm at: " },
  { label: "Ask about the menu", text: "Hello Talent Yummy Bite, I have a question about the menu." },
];

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="currentColor">
      <path d="M16.04 3C9.4 3 4 8.36 4 14.96c0 2.3.66 4.54 1.9 6.47L4 29l7.8-1.85a12.1 12.1 0 0 0 4.24.77h.01C22.67 27.92 28 22.56 28 15.96 28 9.36 22.67 3 16.04 3Zm0 22.9c-1.36 0-2.7-.3-3.92-.88l-.28-.13-4.62 1.1 1.13-4.38-.18-.29a10 10 0 0 1-1.55-5.36c0-5.52 4.5-10.01 10.03-10.01 5.52 0 10 4.49 10 10.01 0 5.52-4.5 9.94-10.6 9.94Zm5.5-7.42c-.3-.15-1.78-.87-2.05-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.95 1.17-.18.2-.35.22-.65.08-.3-.15-1.27-.47-2.42-1.49-.9-.8-1.5-1.78-1.67-2.08-.18-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.58c-.2 0-.52.08-.8.38-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.78-.73 2.03-1.43.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35Z" />
    </svg>
  );
}

export default function WhatsAppWidget({
  topics = DEFAULT_TOPICS,
  raised = false,
}: {
  topics?: { label: string; text: string }[];
  raised?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // A small "Chat with us" label slides out once, a few seconds after load.
  useEffect(() => {
    if (sessionStorage.getItem("tyb_wa_hint")) return;
    const show = setTimeout(() => setHint(true), 4000);
    const hide = setTimeout(() => {
      setHint(false);
      sessionStorage.setItem("tyb_wa_hint", "1");
    }, 11000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  // The outer box is as big as the (hidden) card, so it lets taps through
  // (pointer-events-none); only the button and the open card take them.

  // Close on Escape or a tap outside.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className={`pointer-events-none fixed right-4 z-50 flex flex-col items-end sm:right-6 ${raised ? "bottom-[104px] lg:bottom-6" : "bottom-4 sm:bottom-6"}`}
    >
      {/* Chat card */}
      <div
        id="wa-card"
        role="dialog"
        aria-label="Chat with us on WhatsApp"
        aria-hidden={!open}
        inert={!open}
        className={`mb-3 w-[min(340px,calc(100vw-32px))] origin-bottom-right overflow-hidden rounded-[26px] bg-white shadow-[0_18px_50px_rgba(74,36,22,0.22)] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [transition-property:opacity,transform,visibility] ${
          open ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "invisible translate-y-3 scale-90 opacity-0"
        }`}
      >
        <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3.5 text-white">
          <span className="relative">
            <Logo id="wa-logo" className="h-11 w-11 rounded-full bg-white" />
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#075E54] bg-[#25D366]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-black">{brand.name}</p>
            <p className="text-xs font-semibold text-white/75">{brand.whatsappDisplay}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="grid h-8 w-8 place-items-center rounded-full text-xl leading-none text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        </div>

        {/* WhatsApp-style chat area */}
        <div className="wa-wallpaper space-y-3 px-4 pb-4 pt-4">
          <div className="relative max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[14px] font-medium leading-snug text-[#111B21] shadow-[0_1px_1px_rgba(0,0,0,0.12)]">
            Hello! Want to order, or have a question about the menu? Pick one below or write your own on WhatsApp.
          </div>
          <div className="flex flex-col items-end gap-2">
            {topics.map((t) => (
              <a
                key={t.label}
                href={whatsappLink(t.text)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl rounded-tr-sm bg-[#D9FDD3] px-3.5 py-2 text-right text-[14px] font-semibold text-[#111B21] shadow-[0_1px_1px_rgba(0,0,0,0.12)] transition hover:-translate-x-0.5 hover:bg-[#c8f7c0]"
              >
                {t.label} →
              </a>
            ))}
          </div>
        </div>

        <div className="border-t border-black/5 p-3">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-extrabold text-white transition hover:bg-[#1ebe5b]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Open WhatsApp chat
          </a>
        </div>
      </div>

      {/* Launcher */}
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className={`hidden rounded-full bg-white px-4 py-2 text-sm font-extrabold text-cocoa shadow-[0_6px_18px_rgba(74,36,22,0.15)] transition duration-500 sm:block ${
            hint && !open ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-3 opacity-0"
          }`}
        >
          Chat with us
        </span>
        <button
          type="button"
          onClick={() => {
            setOpen((o) => !o);
            setHint(false);
          }}
          aria-expanded={open}
          aria-controls="wa-card"
          aria-label={open ? "Close WhatsApp chat" : "Chat with us on WhatsApp"}
          className="pointer-events-auto relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_22px_rgba(37,211,102,0.45)] transition hover:scale-105"
        >
          {!open && <span aria-hidden className="wa-ring absolute inset-0 rounded-full" />}
          <WhatsAppIcon className={`h-8 w-8 transition duration-300 ${open ? "rotate-90 scale-0" : ""}`} />
          <span aria-hidden className={`absolute text-3xl font-light leading-none transition duration-300 ${open ? "scale-100" : "-rotate-90 scale-0"}`}>
            ×
          </span>
        </button>
      </div>
    </div>
  );
}
