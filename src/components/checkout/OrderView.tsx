"use client";
/**
 * ORDER VIEW — /order/<token>. A confetti pop (first visit only), the order
 * code, a live tracker, and the receipt "printing" out of a slot.
 * Refreshes itself every 15 s until the order is completed or cancelled, so
 * the tracker moves when the kitchen updates it in /admin/orders.
 */
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { currency, formatPrice } from "@/lib/menu";
import { STATUS_LABEL, STEPS, type Order, type OrderStatus } from "@/lib/orders-shared";
import { Perforation, Ticket, TicketHead } from "./Ticket";

const unoptimized = (src: string) => src.startsWith("https://res.cloudinary.com/") || src.startsWith("blob:");

const HEADLINE: Record<OrderStatus, (o: Order) => string> = {
  received: () => "Your order is in.",
  preparing: () => "It's on the fire.",
  ready: () => "Ready when you are.",
  on_the_way: () => "Your food is on the way.",
  completed: () => "Enjoy your meal!",
  cancelled: () => "This order was cancelled.",
};

const SUB: Record<OrderStatus, (o: Order) => string> = {
  received: (o) => `We'll call ${o.customer.phone} shortly to confirm it${o.fulfilment === "delivery" ? " and the delivery fee" : ""}.`,
  preparing: () => "The kitchen is cooking your order right now.",
  ready: () => "Your order is packed. Come and collect it while it's hot.",
  on_the_way: () => "A rider has your order and is heading to you.",
  completed: () => "Thanks for eating with Talent Yummy Bite. See you again soon.",
  cancelled: () => "If this is a surprise, please give us a call.",
};

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });

function Confetti() {
  const colours = ["#F0A63A", "#4A2416", "#DCD8E4", "#E39528", "#F6DDB5"];
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0">
      {Array.from({ length: 28 }, (_, i) => {
        const left = (i * 37) % 100;
        const delay = (i % 7) * 0.08;
        const dur = 1.6 + ((i * 13) % 10) / 10;
        const drift = ((i * 29) % 120) - 60;
        return (
          <span
            key={i}
            className="confetti absolute top-0 block h-3 w-2 rounded-[2px]"
            style={
              {
                left: `${left}%`,
                background: colours[i % colours.length],
                animationDelay: `${delay}s`,
                animationDuration: `${dur}s`,
                "--drift": `${drift}px`,
                "--spin": `${(i % 2 ? 1 : -1) * (360 + i * 20)}deg`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

function Tracker({ order }: { order: Order }) {
  const steps = STEPS[order.fulfilment];
  const at = steps.indexOf(order.status);
  const reachedAt = (s: OrderStatus) => order.history.findLast((h) => h.status === s)?.at;
  const pct = at <= 0 ? 0 : (at / (steps.length - 1)) * 100;

  return (
    <ol className="relative grid grid-cols-4" aria-label="Order progress">
      {/* track + fill */}
      <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-5 h-1.5 rounded-full bg-cocoa/10" />
      <span
        aria-hidden
        className="absolute left-[12.5%] top-5 h-1.5 rounded-full bg-saffron transition-[width] duration-1000 ease-out"
        style={{ width: `calc(${pct}% * 0.75)` }}
      />
      {steps.map((s, i) => {
        const done = i < at || order.status === "completed";
        const current = i === at && order.status !== "completed";
        const when = reachedAt(s);
        return (
          <li key={s} className="relative flex flex-col items-center text-center" aria-current={current ? "step" : undefined}>
            <span
              className={`relative grid h-11 w-11 place-items-center rounded-full border-4 text-sm font-black transition ${
                done ? "border-saffron bg-saffron text-cocoa" : current ? "border-saffron bg-white text-cocoa" : "border-cocoa/10 bg-white text-cocoa/30"
              }`}
            >
              {current && <span aria-hidden className="absolute inset-[-8px] animate-ping rounded-full bg-saffron/30" />}
              {done ? "✓" : i + 1}
            </span>
            <span className={`mt-2 text-[12px] font-extrabold leading-tight sm:text-sm ${done || current ? "text-cocoa" : "text-cocoa/40"}`}>
              {STATUS_LABEL[s]}
            </span>
            {when && (done || current) && <span className="mt-0.5 text-[11px] font-semibold text-cocoa/45">{time(when)}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderView({ order, isNew }: { order: Order; isNew: boolean }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const live = order.status !== "completed" && order.status !== "cancelled";

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => router.refresh(), 15000);
    return () => clearInterval(id);
  }, [live, router]);

  // Drop ?new=1 so a reload doesn't pop the confetti again.
  useEffect(() => {
    if (isNew) window.history.replaceState(null, "", window.location.pathname);
  }, [isNew]);

  const first = order.customer.name.split(" ")[0];
  const count = order.items.reduce((n, l) => n + l.qty, 0);
  const delivery = order.fulfilment === "delivery";

  return (
    <>
      {isNew && <Confetti />}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div>
          <p className="anim-step font-script text-3xl leading-none text-saffron-deep sm:text-4xl">
            {isNew ? `Thank you, ${first}!` : `Hi ${first},`}
          </p>
          <h1 className="anim-step mt-1 text-[clamp(38px,7vw,68px)] font-black leading-[0.95] tracking-[-0.03em] text-cocoa" style={{ animationDelay: "80ms" }}>
            {HEADLINE[order.status](order)}
          </h1>
          <p className="anim-step mt-3 max-w-lg text-[15px] font-medium text-cocoa/65" style={{ animationDelay: "160ms" }}>
            {SUB[order.status](order)}
          </p>

          <div className="anim-step mt-6 flex flex-wrap items-center gap-3" style={{ animationDelay: "220ms" }}>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-cocoa/50">Order code</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(order.code).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                });
              }}
              className="rounded-full bg-cocoa px-5 py-2 font-mono text-lg font-black tracking-wider text-[#F6DDB5] transition hover:scale-[1.03]"
              aria-label={`Order code ${order.code}, copy`}
            >
              {order.code}
            </button>
            <span className="text-xs font-bold text-cocoa/50" aria-live="polite">
              {copied ? "Copied!" : "Tap to copy"}
            </span>
          </div>

          {order.status === "cancelled" ? (
            <p className="mt-8 rounded-3xl bg-red-50 px-5 py-4 text-sm font-semibold text-red-800">This order won&apos;t be prepared.</p>
          ) : (
            <section className="anim-step mt-8 rounded-[28px] bg-white px-4 py-6 shadow-[0_2px_20px_rgba(74,36,22,0.05)] sm:px-6" style={{ animationDelay: "300ms" }}>
              <Tracker order={order} />
              {live && (
                <p className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold text-cocoa/45">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                  Live: this page updates by itself. Bookmark it to check back.
                </p>
              )}
            </section>
          )}

          <div className="anim-step mt-6 grid gap-3 sm:grid-cols-2" style={{ animationDelay: "380ms" }}>
            <div className="rounded-3xl bg-white p-5 shadow-[0_2px_20px_rgba(74,36,22,0.05)]">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cocoa/45">{delivery ? "Delivering to" : "Pickup"}</p>
              <p className="mt-1.5 text-[15px] font-bold leading-snug text-cocoa">
                {delivery ? order.address : "Collect from our kitchen. We'll call when it's ready."}
              </p>
              {order.landmark && <p className="mt-1 text-sm font-medium text-cocoa/60">Near {order.landmark}</p>}
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-[0_2px_20px_rgba(74,36,22,0.05)]">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cocoa/45">Paying by</p>
              <p className="mt-1.5 text-[15px] font-bold text-cocoa">{order.payment === "cash" ? "Cash" : "Bank transfer"}</p>
              <p className="mt-1 text-sm font-medium text-cocoa/60">{delivery ? "When your food arrives" : "When you collect"}</p>
            </div>
          </div>

          <Link
            href="/#menu"
            className="mt-8 inline-block rounded-full border-2 border-cocoa/15 px-7 py-3 text-sm font-extrabold uppercase tracking-wide text-cocoa transition hover:border-cocoa/40"
          >
            Order something else
          </Link>
        </div>

        {/* The receipt printing out of its slot */}
        <div>
          <div aria-hidden className="relative z-10 mx-auto h-5 w-[calc(100%+16px)] -translate-x-2 rounded-full bg-cocoa shadow-[inset_0_-4px_0_rgba(0,0,0,0.25)]" />
          <div className="-mt-2.5 overflow-hidden px-1 pb-6">
            <Ticket className={isNew ? "anim-print" : ""}>
              <TicketHead title="Receipt" meta={new Date(order.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })} />
              <Perforation />
              <ul className="space-y-3">
                {order.items.map((l) => (
                  <li key={l.key} className="flex items-center gap-3">
                    <div className="relative h-11 w-11 shrink-0 rounded-xl bg-lilac">
                      {l.image && <Image src={l.image} alt="" fill sizes="44px" unoptimized={unoptimized(l.image)} className="object-contain p-0.5" />}
                    </div>
                    <p className="min-w-0 flex-1 text-sm font-bold leading-tight text-cocoa">
                      <span className="text-cocoa/50">{l.qty}×</span> {l.name}
                      <span className="block text-[11px] font-semibold text-cocoa/45">{l.category}</span>
                    </p>
                    <p className="text-sm font-black text-cocoa">
                      {currency}
                      {formatPrice(l.unitPrice * l.qty)}
                    </p>
                  </li>
                ))}
              </ul>
              {order.notes && (
                <p className="mt-4 rounded-2xl bg-saffron/15 px-3 py-2 text-xs font-semibold text-cocoa/80">
                  <span className="font-script text-base text-cocoa">Note: </span>
                  {order.notes}
                </p>
              )}
              <Perforation />
              <dl className="space-y-1.5 text-sm font-semibold text-cocoa/70">
                <div className="flex justify-between">
                  <dt>
                    Subtotal · {count} item{count === 1 ? "" : "s"}
                  </dt>
                  <dd className="text-cocoa">
                    {currency}
                    {formatPrice(order.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>{delivery ? "Delivery" : "Pickup"}</dt>
                  <dd className="text-cocoa">{delivery ? "Confirmed on call" : "Free"}</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-cocoa/50">Total</span>
                <span className="text-3xl font-black tracking-tight text-cocoa">
                  {currency}
                  {formatPrice(order.subtotal)}
                </span>
              </div>
              <p className="mt-5 text-center font-mono text-xs font-bold tracking-[0.3em] text-cocoa/35">{order.code}</p>
            </Ticket>
          </div>
        </div>
      </div>
    </>
  );
}
