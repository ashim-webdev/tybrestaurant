"use client";
/**
 * CATEGORY CAROUSEL — one menu category (Shawarma, Meals, ...) as an
 * auto-advancing row of dish cards, like the reference video: every few
 * seconds the row slides one card to the left (≈0.7 s ease) and loops.
 *
 * Manual browsing:
 *   • drag with the mouse, or swipe with a finger (vertical page scrolling
 *     still works: the row only takes over sideways gestures)
 *   • sideways scroll on a trackpad or with Shift + mouse wheel
 *   • the ‹ › arrow buttons
 *
 * Autoplay pauses as soon as the visitor does any of the above, and resumes
 * after 10 s without interaction, or straight away once the section has been
 * scrolled off screen.
 *
 * Cards per view (2 phone / 3 tablet / 4 desktop) live in the CSS variable
 * --pv for layout; the same breakpoints in JS decide whether a category has
 * enough items to slide at all. Short categories just sit still, centred.
 *
 * Looping: the list is rendered three times and we keep the position inside
 * the middle copy. After each slide, if we've drifted into the first or last
 * copy we jump by one copy-length with the transition off; the cards there
 * are identical, so the jump is invisible.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "./cart/CartProvider";
import DishCard from "./DishCard";
import WaveBand from "./WaveBand";
import type { Category } from "@/lib/menu";

const INTERVAL = 3500; // autoplay step
const SLIDE_MS = 700; // slide animation
const IDLE_RESUME_MS = 10_000; // resume autoplay after this long without interaction
const DRAG_START_PX = 6; // movement before a press counts as a drag
const WHEEL_STEP = 50; // accumulated sideways wheel delta per card

function perView() {
  const w = window.innerWidth;
  return w >= 1024 ? 4 : w >= 768 ? 3 : 2;
}

type Props = { category: Category; order: number; band: boolean };

export default function CategoryCarousel({ category, order, band }: Props) {
  const items = category.items;
  const n = items.length;
  const [pv, setPv] = useState(2);
  const canSlide = n > pv;
  const slides = canSlide ? [...items, ...items, ...items] : items;

  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  // Hold still while the cart or a dish's details panel is open.
  const cart = useCart();
  const panelOpen = useRef(false);
  panelOpen.current = Boolean(cart?.open || cart?.detail);
  const drag = useRef<{ id: number; x: number; y: number; active: boolean } | null>(null);
  const suppressClick = useRef(false);

  /** Called on every manual interaction: holds autoplay for 10 s. */
  const hold = useCallback(() => {
    pausedUntil.current = Date.now() + IDLE_RESUME_MS;
  }, []);

  useEffect(() => {
    const update = () => setPv(perView());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Start in the middle copy when sliding; reset when the layout changes.
  useEffect(() => {
    setAnimate(false);
    setIndex(canSlide ? n : 0);
    requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
  }, [canSlide, n]);

  /** Move by k cards (negative = back), kept inside the rendered slides. */
  const move = useCallback(
    (k: number) => {
      if (!canSlide || k === 0) return;
      setIndex((i) => Math.max(0, Math.min(3 * n - pv, i + k)));
    },
    [canSlide, n, pv],
  );

  // After a slide, hop back into the middle copy if needed.
  const onEnd = useCallback(
    (e: React.TransitionEvent<HTMLUListElement>) => {
      if (e.target !== e.currentTarget || !canSlide) return; // ignore card hover transitions
      if (index < n || index >= 2 * n) {
        setAnimate(false);
        setIndex((((index - n) % n) + n) % n + n);
        requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
      }
    },
    [canSlide, index, n],
  );

  // Autoplay, staggered per category so the rows don't all move at once.
  useEffect(() => {
    if (!canSlide) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id: number | undefined;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        if (document.hidden || drag.current?.active || panelOpen.current) return;
        if (Date.now() < pausedUntil.current) return;
        move(1);
      }, INTERVAL);
    }, order * 700);
    return () => {
      window.clearTimeout(start);
      if (id) window.clearInterval(id);
    };
  }, [canSlide, move, order]);

  // Scrolling the section off screen cancels the pause.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pausedUntil.current = 0;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Sideways trackpad / Shift+wheel scrolling. Needs a non-passive listener
  // so we can stop the browser from scrolling the page sideways.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !canSlide) return;
    let acc = 0;
    let lockedUntil = 0;
    const onWheel = (e: WheelEvent) => {
      const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return; // vertical: let the page scroll
      e.preventDefault();
      hold();
      const now = Date.now();
      if (now < lockedUntil) return; // swallow trackpad momentum after a step
      acc += dx;
      if (Math.abs(acc) >= WHEEL_STEP) {
        move(acc > 0 ? 1 : -1);
        acc = 0;
        lockedUntil = now + 450;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [canSlide, hold, move]);

  // ----- Drag / swipe (pointer events cover mouse, touch and pen) -----
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canSlide || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.active) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null; // a vertical page scroll, not ours
        return;
      }
      if (Math.abs(dx) < DRAG_START_PX) return;
      d.active = true;
      setDragging(true);
      setAnimate(false);
      viewportRef.current?.setPointerCapture(e.pointerId);
      hold();
    }
    const cardW = (viewportRef.current?.offsetWidth ?? 1) / pv;
    setDragX(Math.max(-cardW * pv, Math.min(cardW * pv, dx)));
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.active) return;
    const cardW = (viewportRef.current?.offsetWidth ?? 1) / pv;
    let k = -Math.round(dragX / cardW);
    if (k === 0 && Math.abs(dragX) > 40) k = dragX < 0 ? 1 : -1; // short flick still moves one card
    k = Math.max(-pv, Math.min(pv, k));
    suppressClick.current = true; // a drag shouldn't also "click" Order now
    setTimeout(() => (suppressClick.current = false), 0);
    if (viewportRef.current?.hasPointerCapture(e.pointerId)) viewportRef.current.releasePointerCapture(e.pointerId);
    setDragging(false);
    setAnimate(true);
    setDragX(0);
    move(k);
    hold();
  };

  const arrow =
    "grid h-10 w-10 place-items-center rounded-full border border-saffron bg-white text-cocoa transition hover:bg-saffron";

  return (
    <section
      ref={sectionRef}
      id={category.slug}
      className="relative scroll-mt-4"
      aria-roledescription="carousel"
      aria-label={`${category.title} menu`}
    >
      {band && <WaveBand />}
      <div className="relative mx-auto w-full max-w-[1280px] px-[2.4%] pb-[9%] pt-[8%] md:pb-[5%] md:pt-[5%]">
        <div className="mb-[4%] flex items-end justify-between gap-4 md:mb-[2%]">
          <h2 className="leading-none text-cocoa">
            <span className="block font-script text-[clamp(20px,5vw,40px)] leading-[0.9]">Our</span>
            <span className="block text-[clamp(34px,9vw,72px)] font-black tracking-[-0.02em]">{category.title}</span>
            {category.note && (
              <span className="mt-2 block text-[clamp(13px,1.6vw,17px)] font-semibold tracking-normal text-cocoa/80">
                {category.note}
              </span>
            )}
          </h2>
          {canSlide && (
            <div className="flex gap-2 pb-2">
              <button
                type="button"
                className={arrow}
                onClick={() => {
                  hold();
                  move(-1);
                }}
                aria-label={`Previous ${category.title}`}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                className={arrow}
                onClick={() => {
                  hold();
                  move(1);
                }}
                aria-label={`Next ${category.title}`}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <div
          ref={viewportRef}
          className={`overflow-hidden [--pv:2] md:[--pv:3] lg:[--pv:4] ${
            canSlide ? `touch-pan-y select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}` : ""
          }`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onDragStart={(e) => e.preventDefault()}
          onClickCapture={(e) => {
            if (suppressClick.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          <ul
            className={`flex ${canSlide ? "" : "justify-center"}`}
            style={{
              transform: `translateX(calc(-100% / var(--pv) * ${index} + ${dragX}px))`,
              transition: animate ? `transform ${SLIDE_MS}ms cubic-bezier(0.65, 0, 0.35, 1)` : "none",
            }}
            onTransitionEnd={onEnd}
          >
            {slides.map((item, i) => (
              <li
                key={`${item.slug}-${i}`}
                className="shrink-0 basis-[calc(100%/var(--pv))]"
                aria-hidden={i < index || i >= index + pv}
              >
                <DishCard item={item} kicker={category.kicker} category={{ slug: category.slug, title: category.title }} tone={(i % n) % 2 === 0 ? "lilac" : "saffron"} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
