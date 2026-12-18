"use client";
/**
 * CART BUTTON + DRAWER — a round bag button fixed to the top-right corner
 * (it stays in view while scrolling), with a count badge that bumps each
 * time a dish lands. Clicking it slides the cart in from the right (SidePanel).
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { currency, formatPrice } from "@/lib/menu";
import { useCart } from "./CartProvider";
import { CART_TARGET_ID } from "./flyToCart";
import SidePanel from "./SidePanel";

export function BagIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 8h14l-1.2 11.1A2 2 0 0 1 15.8 21H8.2a2 2 0 0 1-2-1.9L5 8Z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </svg>
  );
}

const unoptimized = (src: string) => src.startsWith("https://res.cloudinary.com/") || src.startsWith("blob:");

export default function CartButton() {
  const cart = useCart();
  const [bump, setBump] = useState(false);
  const pulse = cart?.pulse ?? 0;

  // Bump the button each time a dish lands.
  useEffect(() => {
    if (!pulse) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(t);
  }, [pulse]);


  if (!cart) return null;
  const { lines, count, total, setQty, remove, clear, open, setOpen } = cart;

  return (
    <>
      <button
        id={CART_TARGET_ID}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
        aria-haspopup="dialog"
        className={`fixed right-3 top-3 z-40 grid h-12 w-12 place-items-center rounded-full bg-cocoa text-[#F6DDB5] shadow-[0_6px_18px_rgba(74,36,22,0.28)] transition-transform duration-300 hover:scale-105 sm:right-5 sm:h-14 sm:w-14 ${
          bump ? "anim-cart-bump" : ""
        }`}
      >
        <BagIcon className="h-6 w-6 sm:h-7 sm:w-7" />
        {count > 0 && (
          <span
            key={pulse}
            className="anim-cart-count absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-saffron px-1.5 text-xs font-black text-cocoa ring-2 ring-[#F4F1EC]"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      <SidePanel
        open={open}
        onClose={() => setOpen(false)}
        label="Your cart"
        header={
          <>
            <BagIcon className="h-6 w-6 text-cocoa" />
            <h2 className="text-xl font-black tracking-tight text-cocoa">Your cart</h2>
            <span className="text-sm font-bold text-cocoa/50">{count}</span>
          </>
        }
      >

          {lines.length === 0 ? (
            <div className="grid flex-1 place-items-center px-8 text-center">
              <div>
                <BagIcon className="mx-auto h-12 w-12 text-cocoa/25" />
                <p className="mt-4 text-lg font-black text-cocoa">Your cart is empty</p>
                <p className="mt-1 text-sm font-medium text-cocoa/60">Tap &ldquo;Order now&rdquo; on any dish to add it.</p>
                <a
                  href="#menu"
                  onClick={() => setOpen(false)}
                  className="mt-6 inline-block rounded-full bg-saffron px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-cocoa transition hover:bg-saffron-deep"
                >
                  Browse the menu
                </a>
              </div>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-cocoa/10 overflow-y-auto px-5">
                {lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-3 py-4">
                    <div className="relative h-16 w-16 shrink-0 rounded-2xl bg-lilac">
                      {l.image && (
                        <Image src={l.image} alt="" fill sizes="64px" unoptimized={unoptimized(l.image)} className="object-contain p-1" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-black text-cocoa">{l.name}</p>
                      <p className="text-xs font-semibold text-cocoa/55">{l.category}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex items-center rounded-full bg-white shadow-[0_1px_4px_rgba(74,36,22,0.08)]">
                          <button
                            type="button"
                            onClick={() => setQty(l.key, l.qty - 1)}
                            aria-label={`One less ${l.name}`}
                            className="grid h-8 w-8 place-items-center rounded-full text-lg font-bold text-cocoa transition hover:bg-cocoa/5"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm font-black text-cocoa" aria-live="polite">
                            {l.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(l.key, l.qty + 1)}
                            aria-label={`One more ${l.name}`}
                            className="grid h-8 w-8 place-items-center rounded-full text-lg font-bold text-cocoa transition hover:bg-cocoa/5"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(l.key)}
                          className="text-xs font-bold text-cocoa/50 underline-offset-2 transition hover:text-red-700 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <p className="self-start pt-0.5 text-[15px] font-black text-cocoa">
                      {currency}
                      {formatPrice(l.price * l.qty)}
                    </p>
                  </li>
                ))}
              </ul>

              <footer className="border-t border-cocoa/10 bg-white px-5 pb-6 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold uppercase tracking-wide text-cocoa/60">Total</span>
                  <span className="text-2xl font-black text-cocoa">
                    {currency}
                    {formatPrice(total)}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className="mt-4 block rounded-full bg-saffron py-3.5 text-center text-sm font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:bg-saffron-deep"
                >
                  Checkout
                </Link>
                <button type="button" onClick={clear} className="mt-3 w-full text-center text-xs font-bold text-cocoa/50 transition hover:text-red-700">
                  Empty cart
                </button>
              </footer>
            </>
          )}
      </SidePanel>
    </>
  );
}
