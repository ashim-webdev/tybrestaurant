"use client";
/**
 * ITEM PANEL — a dish's full details, sliding in from the right like the cart.
 * Big photo on the card's colour, name, category, price, description, then a
 * quantity picker and "Add to cart". Adding closes the panel and flies the
 * photo into the cart button.
 */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { currency, formatPrice } from "@/lib/menu";
import { useCart, type Detail } from "./CartProvider";
import { flyToCart } from "./flyToCart";
import SidePanel from "./SidePanel";

const unoptimized = (src: string) => src.startsWith("https://res.cloudinary.com/") || src.startsWith("blob:");

export default function ItemPanel() {
  const cart = useCart();
  const [qty, setQty] = useState(1);
  // Keep showing the last dish while the panel slides out.
  const [shown, setShown] = useState<Detail | null>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const detail = cart?.detail ?? null;

  useEffect(() => {
    if (detail) {
      setShown(detail);
      setQty(1);
    }
  }, [detail]);

  if (!cart) return null;
  const d = shown;
  const inCart = d ? cart.qtyOf(d.category.slug, d.item.slug) : 0;

  async function addToCart() {
    if (!cart || !d) return;
    const photo = photoRef.current;
    const n = qty;
    cart.showDetail(null);
    await flyToCart(photo);
    cart.add(
      {
        categorySlug: d.category.slug,
        slug: d.item.slug,
        category: d.category.title,
        name: d.item.name,
        price: d.item.price,
        unit: d.item.unit,
        image: d.item.image,
      },
      n,
    );
    cart.landed();
  }

  return (
    <SidePanel open={Boolean(detail)} onClose={() => cart.showDetail(null)} label={d ? d.item.name : "Dish details"}>
      {d && (
        <>
          <div className="flex-1 overflow-y-auto">
            <div className={`relative px-8 pb-6 pt-14 ${d.tone === "saffron" ? "bg-saffron" : "bg-lilac"}`}>
              <div ref={photoRef} className="relative mx-auto aspect-[10/7] w-full max-w-[340px]">
                {d.item.image ? (
                  <Image
                    src={d.item.image}
                    alt={d.item.name}
                    fill
                    sizes="340px"
                    unoptimized={unoptimized(d.item.image)}
                    className="object-contain drop-shadow-[0_14px_18px_rgba(60,30,10,0.22)]"
                  />
                ) : (
                  <div className="grid h-full place-items-center rounded-3xl border-2 border-dashed border-cocoa/25 text-sm font-bold uppercase text-cocoa/45">
                    Photo
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 pb-6 pt-5">
              <p className="font-script text-2xl leading-none text-cocoa">{d.kicker}</p>
              <h2 className="mt-1 text-[32px] font-black leading-[1.05] tracking-[-0.02em] text-cocoa">{d.item.name}</h2>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-cocoa/70">
                  {d.category.title}
                </span>
                {inCart > 0 && (
                  <span className="rounded-full bg-cocoa px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#F6DDB5]">
                    {inCart} in your cart
                  </span>
                )}
              </div>
              <p className="mt-5 flex items-baseline gap-1.5 text-cocoa">
                <span className="text-3xl font-black">
                  {currency}
                  {formatPrice(d.item.price)}
                </span>
                {d.item.unit && <span className="text-sm font-bold text-cocoa/60">{d.item.unit}</span>}
              </p>
              <p className="mt-4 text-[15px] font-medium leading-relaxed text-cocoa/85">{d.item.description}</p>
            </div>
          </div>

          <footer className="flex items-center gap-3 border-t border-cocoa/10 bg-white px-5 pb-6 pt-4">
            <div className="flex items-center rounded-full bg-[#F4F1EC]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="One less"
                className="grid h-12 w-11 place-items-center rounded-full text-xl font-bold text-cocoa transition hover:bg-cocoa/5 disabled:opacity-30"
              >
                −
              </button>
              <span className="w-7 text-center text-base font-black text-cocoa" aria-live="polite" aria-label={`Quantity ${qty}`}>
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(50, q + 1))}
                aria-label="One more"
                className="grid h-12 w-11 place-items-center rounded-full text-xl font-bold text-cocoa transition hover:bg-cocoa/5"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={addToCart}
              className="flex h-12 flex-1 items-center justify-between rounded-full bg-saffron px-5 text-sm font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:bg-saffron-deep"
            >
              <span>Add to cart</span>
              <span>
                {currency}
                {formatPrice(d.item.price * qty)}
              </span>
            </button>
          </footer>
        </>
      )}
    </SidePanel>
  );
}
