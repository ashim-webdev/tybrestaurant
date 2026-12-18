"use client";
/**
 * ORDER BUTTON — on a dish card. Sends the card's photo flying into the cart,
 * then adds the dish when it lands. Outside the cart (the admin's preview)
 * it's a plain button that does nothing. `photoId` points at a photo that
 * isn't inside the button's card (the hero's Special Shawarma).
 */
import { useRef } from "react";
import type { Item } from "@/lib/menu";
import { useCart } from "./CartProvider";
import { flyToCart } from "./flyToCart";

type Props = {
  item: Item;
  category: { slug: string; title: string };
  className: string;
  photoId?: string;
};

export default function OrderButton({ item, category, className, photoId }: Props) {
  const cart = useCart();
  const busy = useRef(false);

  return (
    <button
      type="button"
      className={className}
      aria-label={`Add ${item.name} to cart`}
      onClick={async (e) => {
        if (!cart || busy.current) return;
        busy.current = true;
        const card = e.currentTarget.closest("article");
        const photo = photoId
          ? document.getElementById(photoId)
          : (card?.querySelector<HTMLElement>("[data-dish-photo]") ?? null);
        await flyToCart(photo);
        cart.add({
          categorySlug: category.slug,
          slug: item.slug,
          category: category.title,
          name: item.name,
          price: item.price,
          unit: item.unit,
          image: item.image,
        });
        cart.landed();
        busy.current = false;
      }}
    >
      Order now
    </button>
  );
}
