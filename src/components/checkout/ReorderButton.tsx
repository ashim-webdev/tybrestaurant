"use client";
/**
 * ORDER AGAIN — puts a past order's dishes (those still on the menu, at
 * today's prices) back in the cart and goes to checkout.
 */
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";

export type ReorderLine = { categorySlug: string; slug: string; category: string; name: string; price: number; unit?: string; image: string; qty: number };

export default function ReorderButton({ lines, missing }: { lines: ReorderLine[]; missing: number }) {
  const cart = useCart();
  const router = useRouter();
  if (!lines.length) return <span className="text-xs font-semibold text-cocoa/45">No longer on the menu</span>;
  return (
    <button
      type="button"
      title={missing ? `${missing} dish${missing === 1 ? " is" : "es are"} no longer on the menu and will be left out` : undefined}
      onClick={() => {
        if (!cart) return;
        for (const { qty, ...l } of lines) cart.add(l, qty);
        router.push("/checkout");
      }}
      className="rounded-full bg-saffron px-5 py-2.5 text-sm font-extrabold text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:-translate-y-0.5 hover:bg-saffron-deep"
    >
      Order again
    </button>
  );
}
