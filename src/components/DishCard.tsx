"use client";
/**
 * DISH CARD — one menu item in a category carousel.
 * The food photo overhangs the top of the rounded card, and the white price
 * badge straddles the card's top-right edge. Sizes are cqw of the slide.
 * Long item names ("Chicken & 2 Sausage") drop to a smaller size and wrap.
 * On the public menu, clicking the card (or its name, by keyboard) opens the
 * dish's details panel; "Order now" adds it straight to the cart.
 */
import Image from "next/image";
import PriceBadge from "./PriceBadge";
import OrderButton from "./cart/OrderButton";
import { useCart } from "./cart/CartProvider";
import type { Item } from "@/lib/menu";

type Props = {
  item: Item;
  kicker: string;
  tone: "lilac" | "saffron";
  /** Given on the public menu: makes "Order now" add to the cart. Left out in the admin preview. */
  category?: { slug: string; title: string };
};

export default function DishCard({ item, kicker, tone, category }: Props) {
  const cart = useCart();
  const open = category && cart ? () => cart.showDetail({ item, category, kicker, tone }) : undefined;
  const saffron = tone === "saffron";
  const orderClass = `whitespace-nowrap rounded-full px-[7cqw] py-[2.2cqw] text-[max(8px,3.1cqw)] font-extrabold uppercase tracking-wide text-cocoa transition hover:-translate-y-0.5 ${
                saffron
                  ? "bg-white shadow-[0_2px_6px_rgba(74,36,22,0.12)]"
                  : "bg-saffron shadow-[0_3px_8px_rgba(240,166,58,0.35)]"
              }`;
  const len = item.name.length;
  const nameSize = len <= 8 ? "text-[14.5cqw]" : len <= 12 ? "text-[11.5cqw]" : "text-[10cqw]";
  return (
    <article
      className={`cq h-full ${open ? "cursor-pointer" : ""}`}
      onClick={(e) => {
        // Buttons inside (Order now, the name) handle themselves.
        if (open && !(e.target as HTMLElement).closest("button")) open();
      }}
    >
      <div className="relative flex h-full w-[88cqw] flex-col">
        {/* Photo */}
        <div data-dish-photo className="relative z-10 -ml-[6cqw] h-[72cqw] w-[100cqw]">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              // Admin photos come from Cloudinary already resized; blob: is the admin preview.
              unoptimized={item.image.startsWith("https://res.cloudinary.com/") || item.image.startsWith("blob:")}
              sizes="(max-width: 768px) 50vw, (max-width: 1100px) 33vw, 280px"
              className="object-contain object-bottom drop-shadow-[0_8px_10px_rgba(60,30,10,0.15)]"
            />
          ) : (
            <div className="absolute inset-x-[14cqw] bottom-[18cqw] top-[6cqw] grid place-items-center rounded-full border-2 border-dashed border-cocoa/25 text-[4cqw] font-bold uppercase tracking-wide text-cocoa/45">
              Photo
            </div>
          )}
        </div>

        {/* Card */}
        <div
          className={`relative -mt-[16cqw] flex min-h-[90cqw] flex-1 flex-col rounded-[13cqw] px-[7cqw] pb-[8cqw] pt-[22cqw] ${
            saffron ? "bg-saffron" : "bg-lilac"
          }`}
        >
          <PriceBadge price={item.price} unit={item.unit} className="absolute right-[-5cqw] top-[-12cqw] z-20 w-[25cqw]" />
          <p className="font-script text-[8.5cqw] leading-none text-cocoa">{kicker}</p>
          <h3 className={`mt-[1cqw] ${nameSize} font-black leading-[1.02] tracking-[-0.02em] text-cocoa`}>
            {open ? (
              <button
                type="button"
                onClick={open}
                aria-haspopup="dialog"
                className="text-left outline-none focus-visible:underline focus-visible:decoration-saffron focus-visible:decoration-4 focus-visible:underline-offset-4"
              >
                {item.name}
              </button>
            ) : (
              item.name
            )}
          </h3>
          <p className="mt-[5cqw] text-[max(9px,3.4cqw)] font-medium leading-[1.45] text-cocoa/90">
            {item.description}
          </p>
          <div className="mt-auto flex justify-end pt-[6cqw]">
            {category ? (
              <OrderButton item={item} category={category} className={orderClass} />
            ) : (
              <button type="button" className={orderClass}>
                Order now
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
