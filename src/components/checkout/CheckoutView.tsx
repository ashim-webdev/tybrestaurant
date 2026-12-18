"use client";
/**
 * CHECKOUT — five short steps on the left, the live order ticket on the right
 * (below the form on phones, with a sticky "Place order" bar).
 *
 *   1 Delivery or pickup   2 Your details   3 Where to (delivery only)
 *   4 Notes for the kitchen (quick chips + free text)   5 How you'll pay
 *
 * Payment happens on delivery or at pickup (cash or transfer); there's no
 * card payment yet. On success the cart empties and the customer lands on
 * their order's tracking page.
 */
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { placeOrder, type CheckoutState } from "@/app/checkout/actions";
import { useCart } from "@/components/cart/CartProvider";
import { BagIcon } from "@/components/cart/CartButton";
import { currency, formatPrice } from "@/lib/menu";
import { Perforation, Ticket, TicketHead } from "./Ticket";

type Prefill = { name?: string; email?: string; phone?: string };

const CHIPS = ["Extra spicy", "No onions", "Extra sauce", "Less salt", "Cut in half", "Extra serviette"];

const input =
  "mt-1.5 w-full rounded-2xl border bg-[#FAF8F5] px-4 py-3 text-[15px] font-medium text-cocoa outline-none transition placeholder:text-cocoa/35 focus:border-saffron focus:bg-white focus:ring-4 focus:ring-saffron/25";
const border = (err?: string) => (err ? "border-red-400" : "border-cocoa/15");
const unoptimized = (src: string) => src.startsWith("https://res.cloudinary.com/") || src.startsWith("blob:");

function Step({ n, title, sub, children }: { n: number; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="anim-step rounded-[28px] bg-white p-5 shadow-[0_2px_20px_rgba(74,36,22,0.05)] sm:p-7" style={{ animationDelay: `${n * 70}ms` }}>
      <div className="flex items-start gap-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-saffron text-lg font-black text-cocoa">{n}</span>
        <div className="min-w-0 pt-0.5">
          <h2 className="text-xl font-black tracking-tight text-cocoa">{title}</h2>
          {sub && <p className="mt-0.5 text-sm font-medium text-cocoa/60">{sub}</p>}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-bold text-cocoa">
        {label}
        {children}
      </label>
      {error ? <p className="mt-1.5 text-[13px] font-semibold text-red-700">{error}</p> : hint && <p className="mt-1.5 text-[13px] font-medium text-cocoa/55">{hint}</p>}
    </div>
  );
}

function ScooterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="12" cy="35" r="5" />
      <circle cx="37" cy="35" r="5" />
      <path d="M17 35h13l4-12h5" />
      <path d="M30 23l-3-9h-4" />
      <rect x="6" y="15" width="13" height="11" rx="2" />
      <path d="M6 30h11" />
    </svg>
  );
}

/** A big selectable card backed by a real radio input. */
function Choice({
  name,
  value,
  checked,
  onChange,
  icon,
  title,
  sub,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  icon: React.ReactNode;
  title: string;
  sub: string;
}) {
  return (
    <label
      className={`group relative flex cursor-pointer items-center gap-4 rounded-3xl border-2 p-4 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-saffron/30 ${
        checked ? "border-saffron bg-saffron/15" : "border-cocoa/10 bg-[#FAF8F5] hover:border-cocoa/25"
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      <span
        className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl transition ${checked ? "anim-wiggle bg-saffron text-cocoa" : "bg-white text-cocoa/60"}`}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-base font-black text-cocoa">{title}</span>
        <span className="block text-[13px] font-medium leading-snug text-cocoa/60">{sub}</span>
      </span>
      <span
        aria-hidden
        className={`absolute right-4 top-4 grid h-6 w-6 place-items-center rounded-full border-2 text-xs font-black transition ${
          checked ? "border-cocoa bg-cocoa text-[#F6DDB5]" : "border-cocoa/20"
        }`}
      >
        {checked ? "✓" : ""}
      </span>
    </label>
  );
}

export default function CheckoutView({ prefill }: { prefill: Prefill }) {
  const cart = useCart();
  const router = useRouter();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const [, startTransition] = useTransition();
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [payment, setPayment] = useState<"cash" | "transfer">("cash");
  const [name, setName] = useState(prefill.name ?? "");
  const [chips, setChips] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [placed, setPlaced] = useState(false);
  const sent = useRef<string | null>(null);
  const f = state.fields ?? {};

  // Order placed: empty the cart and go to its tracking page.
  useEffect(() => {
    // Once per order: clearing the cart re-runs this effect.
    if (state.ok && state.token && cart && sent.current !== state.token) {
      sent.current = state.token;
      setPlaced(true);
      cart.clear();
      router.push(`/order/${state.token}?new=1`);
    }
  }, [state, cart, router]);

  // Jump to the first problem after a failed attempt.
  useEffect(() => {
    if (!state.fields) return;
    const first = document.querySelector<HTMLElement>("[data-invalid=true]");
    first?.scrollIntoView({ behavior: "smooth", block: "center" });
    first?.focus({ preventScroll: true });
  }, [state]);

  if (!cart) return null;
  const { lines, count, total, setQty, remove, ready } = cart;
  const delivery = fulfilment === "delivery";
  const notes = [chips.join(", "), note.trim()].filter(Boolean).join(". ");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("items", JSON.stringify(lines.map((l) => ({ key: l.key, qty: l.qty }))));
    fd.set("notes", notes);
    startTransition(() => action(fd));
  }

  if (!ready || placed) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-center">
        {placed && (
          <div>
            <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-4 border-saffron border-t-transparent" />
            <p className="mt-4 text-lg font-black text-cocoa">Sending your ticket to the kitchen…</p>
          </div>
        )}
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto grid min-h-[60vh] max-w-md place-items-center text-center">
        <div>
          <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-white shadow-[0_2px_20px_rgba(74,36,22,0.06)]">
            <BagIcon className="h-11 w-11 text-cocoa/30" />
          </div>
          <h1 className="mt-6 text-3xl font-black tracking-tight text-cocoa">Your cart is empty</h1>
          <p className="mt-2 font-medium text-cocoa/60">Pick something tasty from the menu first, then come back here.</p>
          <Link
            href="/#menu"
            className="mt-7 inline-block rounded-full bg-saffron px-8 py-3.5 text-sm font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:bg-saffron-deep"
          >
            Browse the menu
          </Link>
        </div>
      </div>
    );
  }

  const placeLabel = pending ? "Placing order…" : `Place order · ${currency}${formatPrice(total)}`;
  const payWhere = delivery ? "when your food arrives" : "when you collect";

  return (
    <>
      <header className="anim-step mb-8 text-center lg:mb-10 lg:text-left">
        <p className="font-script text-3xl leading-none text-saffron-deep sm:text-4xl">Checkout</p>
        <h1 className="mt-1 text-[clamp(40px,8vw,72px)] font-black leading-[0.95] tracking-[-0.03em] text-cocoa">Almost yours.</h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] font-medium text-cocoa/65 lg:mx-0">
          Tell us how you want it and we&apos;ll start cooking. You pay {payWhere}, so no card is needed.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <form id="checkout-form" onSubmit={submit} noValidate className="space-y-5">
          <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

          <Step n={1} title="How do you want it?">
            <div className="grid gap-3 sm:grid-cols-2">
              <Choice
                name="fulfilment"
                value="delivery"
                checked={delivery}
                onChange={() => setFulfilment("delivery")}
                icon={<ScooterIcon className="h-8 w-8" />}
                title="Delivery"
                sub="Hot to your door"
              />
              <Choice
                name="fulfilment"
                value="pickup"
                checked={!delivery}
                onChange={() => setFulfilment("pickup")}
                icon={<BagIcon className="h-7 w-7" />}
                title="Pickup"
                sub="Skip the wait and collect it"
              />
            </div>
          </Step>

          <Step n={2} title="Who's eating?" sub="We'll call this number to confirm your order.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name" error={f.name}>
                <input
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-invalid={Boolean(f.name)}
                  className={`${input} ${border(f.name)}`}
                />
              </Field>
              <Field label="Phone number" error={f.phone}>
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="e.g. 0803 123 4567"
                  defaultValue={prefill.phone}
                  data-invalid={Boolean(f.phone)}
                  className={`${input} ${border(f.phone)}`}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Email (optional)" error={f.email} hint="For a copy of your order ticket.">
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    defaultValue={prefill.email}
                    data-invalid={Boolean(f.email)}
                    className={`${input} ${border(f.email)}`}
                  />
                </Field>
              </div>
            </div>
          </Step>

          <Step n={3} title={delivery ? "Where should we bring it?" : "Picking it up"}>
            <div className={`grid transition-[grid-template-rows] duration-500 ${delivery ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden" inert={!delivery}>
                <div className="grid gap-4 p-1">
                  <Field label="Delivery address" error={f.address}>
                    <textarea
                      name="address"
                      rows={2}
                      autoComplete="street-address"
                      placeholder="House number, street and area"
                      data-invalid={Boolean(f.address)}
                      className={`${input} ${border(f.address)} resize-none`}
                    />
                  </Field>
                  <Field label="Nearest landmark (optional)" error={f.landmark} hint="Helps the rider find you faster.">
                    <input name="landmark" placeholder="e.g. Opposite the filling station" className={`${input} ${border(f.landmark)}`} />
                  </Field>
                  <p className="rounded-2xl bg-lilac/60 px-4 py-3 text-[13px] font-semibold text-cocoa/75">
                    The delivery fee depends on where you are. We&apos;ll tell you when we call to confirm.
                  </p>
                </div>
              </div>
            </div>
            {!delivery && (
              <p className="anim-step flex items-center gap-3 rounded-2xl bg-lilac/60 px-4 py-4 text-sm font-semibold text-cocoa/80">
                <BagIcon className="h-6 w-6 shrink-0 text-cocoa" />
                We&apos;ll call you when your order is packed and ready to collect.
              </p>
            )}
          </Step>

          <Step n={4} title="Anything for the kitchen?" sub="Tap to add. All optional.">
            <div className="flex flex-wrap gap-2">
              {CHIPS.map((c) => {
                const on = chips.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setChips((prev) => (on ? prev.filter((x) => x !== c) : [...prev, c]))}
                    className={`rounded-full border-2 px-4 py-2 text-sm font-bold transition ${
                      on ? "border-cocoa bg-cocoa text-[#F6DDB5]" : "border-cocoa/15 bg-[#FAF8F5] text-cocoa hover:border-cocoa/35"
                    }`}
                  >
                    {on ? "✓ " : "+ "}
                    {c}
                  </button>
                );
              })}
            </div>
            <div className="mt-4">
              <Field label="Other notes" error={f.notes}>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  maxLength={240}
                  placeholder="Allergies, gate code, anything else…"
                  className={`${input} ${border(f.notes)} resize-none`}
                />
              </Field>
            </div>
          </Step>

          <Step n={5} title="How will you pay?" sub={`You pay ${payWhere}.`}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Choice
                name="payment"
                value="cash"
                checked={payment === "cash"}
                onChange={() => setPayment("cash")}
                icon={<span className="text-2xl font-black">{currency}</span>}
                title="Cash"
                sub={delivery ? "Pay the rider" : "Pay at the counter"}
              />
              <Choice
                name="payment"
                value="transfer"
                checked={payment === "transfer"}
                onChange={() => setPayment("transfer")}
                icon={
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden>
                    <path d="M3 10 12 4l9 6" />
                    <path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />
                  </svg>
                }
                title="Bank transfer"
                sub="We'll share account details on the call"
              />
            </div>
          </Step>
        </form>

        {/* The ticket */}
        <aside className="lg:sticky lg:top-6">
          <Ticket className="anim-ticket">
            <TicketHead title="Order ticket" meta={name.trim() ? `For ${name.trim().split(" ")[0]}` : "Talent Yummy Bite"} />
            <Perforation />
            <ul className="space-y-4">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-3">
                  <div className="relative h-14 w-14 shrink-0 rounded-2xl bg-lilac">
                    {l.image && <Image src={l.image} alt="" fill sizes="56px" unoptimized={unoptimized(l.image)} className="object-contain p-1" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-black leading-tight text-cocoa">{l.name}</p>
                      <p className="shrink-0 text-sm font-black text-cocoa">
                        {currency}
                        {formatPrice(l.price * l.qty)}
                      </p>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex items-center rounded-full bg-[#F4F1EC]">
                        <button
                          type="button"
                          onClick={() => setQty(l.key, l.qty - 1)}
                          aria-label={`One less ${l.name}`}
                          className="grid h-7 w-7 place-items-center rounded-full font-bold text-cocoa hover:bg-cocoa/5"
                        >
                          −
                        </button>
                        <span className="w-5 text-center text-xs font-black text-cocoa">{l.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(l.key, l.qty + 1)}
                          aria-label={`One more ${l.name}`}
                          className="grid h-7 w-7 place-items-center rounded-full font-bold text-cocoa hover:bg-cocoa/5"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-[11px] font-semibold text-cocoa/45">{l.category}</span>
                      <button type="button" onClick={() => remove(l.key)} className="ml-auto text-[11px] font-bold text-cocoa/40 hover:text-red-700">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {notes && (
              <p className="mt-4 rounded-2xl bg-saffron/15 px-3 py-2 text-xs font-semibold text-cocoa/80">
                <span className="font-script text-base text-cocoa">Note: </span>
                {notes}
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
                  {formatPrice(total)}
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
                {formatPrice(total)}
              </span>
            </div>
            {state.error && (
              <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                {state.error}
              </p>
            )}
            <button
              form="checkout-form"
              disabled={pending}
              className="mt-5 hidden w-full rounded-full bg-saffron py-4 text-sm font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:-translate-y-0.5 hover:bg-saffron-deep disabled:translate-y-0 disabled:opacity-70 lg:block"
            >
              {placeLabel}
            </button>
            <p className="mt-3 text-center text-xs font-semibold text-cocoa/45">Pay {payWhere} · No card needed</p>
          </Ticket>
        </aside>
      </div>

      {/* Phones: always-visible place order bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-cocoa/10 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <button
          form="checkout-form"
          disabled={pending}
          className="w-full rounded-full bg-saffron py-4 text-sm font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] disabled:opacity-70"
        >
          {placeLabel}
        </button>
      </div>
    </>
  );
}
