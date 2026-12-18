/**
 * /orders — a logged-in customer's own orders: ones still in progress first
 * (with a mini tracker), then past ones. Each links to its tracking page and
 * can be ordered again. Only orders placed while logged in are linked to the
 * account.
 */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/checkout/Shell";
import ReorderButton, { type ReorderLine } from "@/components/checkout/ReorderButton";
import { getCurrentUser } from "@/lib/auth";
import { getMenu } from "@/lib/dishes";
import { currency, formatPrice } from "@/lib/menu";
import { ordersForUser, STATUS_LABEL, STEPS, type Order } from "@/lib/orders";

export const metadata: Metadata = { title: "My orders | Talent Yummy Bite", robots: { index: false } };
export const dynamic = "force-dynamic";

const unoptimized = (src: string) => src.startsWith("https://res.cloudinary.com/") || src.startsWith("blob:");
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-NG", { timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function Thumbs({ order }: { order: Order }) {
  const shown = order.items.slice(0, 4);
  const more = order.items.length - shown.length;
  return (
    <div className="flex items-center">
      {shown.map((l, i) => (
        <span key={l.key} className="relative -ml-3 h-12 w-12 rounded-full border-[3px] border-white bg-lilac first:ml-0" style={{ zIndex: 10 - i }}>
          {l.image && <Image src={l.image} alt="" fill sizes="48px" unoptimized={unoptimized(l.image)} className="rounded-full object-contain p-0.5" />}
        </span>
      ))}
      {more > 0 && (
        <span className="-ml-3 grid h-12 w-12 place-items-center rounded-full border-[3px] border-white bg-cocoa text-xs font-black text-[#F6DDB5]">+{more}</span>
      )}
    </div>
  );
}

function MiniTracker({ order }: { order: Order }) {
  const steps = STEPS[order.fulfilment];
  const at = steps.indexOf(order.status);
  return (
    <div className="mt-4">
      <div className="flex gap-1.5" aria-hidden>
        {steps.map((s, i) => (
          <span key={s} className={`h-1.5 flex-1 rounded-full ${i < at ? "bg-saffron" : i === at ? "animate-pulse bg-saffron" : "bg-cocoa/10"}`} />
        ))}
      </div>
      <p className="mt-2 text-xs font-bold text-cocoa/60">
        Step {at + 1} of {steps.length}: {STATUS_LABEL[order.status]}
      </p>
    </div>
  );
}

function OrderRow({ order, lines, missing }: { order: Order; lines: ReorderLine[]; missing: number }) {
  const open = order.status !== "completed" && order.status !== "cancelled";
  const count = order.items.reduce((n, l) => n + l.qty, 0);
  const pill =
    order.status === "cancelled"
      ? "bg-red-100 text-red-800"
      : order.status === "completed"
        ? "bg-green-100 text-green-800"
        : "bg-saffron text-cocoa";
  return (
    <li className={`rounded-[28px] bg-white p-5 shadow-[0_2px_20px_rgba(74,36,22,0.05)] sm:p-6 ${open ? "ring-2 ring-saffron/60" : ""}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-mono text-base font-black tracking-wider text-cocoa">{order.code}</span>
        <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ${pill}`}>{STATUS_LABEL[order.status]}</span>
        <span className="ml-auto text-xs font-semibold text-cocoa/50">{when(order.createdAt)}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Thumbs order={order} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-cocoa">{order.items.map((l) => `${l.qty}× ${l.name}`).join(", ")}</p>
          <p className="text-xs font-semibold text-cocoa/50">
            {count} item{count === 1 ? "" : "s"} · {order.fulfilment === "delivery" ? "Delivery" : "Pickup"} · {order.payment === "cash" ? "Cash" : "Transfer"}
          </p>
        </div>
        <p className="text-xl font-black text-cocoa">
          {currency}
          {formatPrice(order.subtotal)}
        </p>
      </div>

      {open && <MiniTracker order={order} />}

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-cocoa/10 pt-4">
        <Link
          href={`/order/${order.token}`}
          className="rounded-full border-2 border-cocoa/15 px-5 py-2 text-sm font-extrabold text-cocoa transition hover:border-cocoa/40"
        >
          {open ? "Track order" : "View receipt"}
        </Link>
        <div className="ml-auto">
          <ReorderButton lines={lines} missing={missing} />
        </div>
      </div>
    </li>
  );
}

export default async function MyOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");

  let orders: Order[] = [];
  let failed = false;
  let menu: Map<string, Omit<ReorderLine, "qty">> = new Map();
  try {
    const [list, cats] = await Promise.all([ordersForUser(user.id, 50), getMenu()]);
    orders = list;
    menu = new Map(
      cats.flatMap((c) =>
        c.items.map((it) => [
          `${c.slug}/${it.slug}`,
          { categorySlug: c.slug, slug: it.slug, category: c.title, name: it.name, price: it.price, unit: it.unit, image: it.image },
        ]),
      ),
    );
  } catch (err) {
    console.error("[orders] could not load:", err);
    failed = true;
  }

  const reorderFor = (o: Order) => {
    const lines = o.items.flatMap((l) => {
      const now = menu.get(l.key);
      return now ? [{ ...now, qty: l.qty }] : [];
    });
    return { lines, missing: o.items.length - lines.length };
  };
  const active = orders.filter((o) => o.status !== "completed" && o.status !== "cancelled");
  const past = orders.filter((o) => !active.includes(o));
  const spent = past.filter((o) => o.status === "completed").reduce((n, o) => n + o.subtotal, 0);

  return (
    <Shell>
      <header className="anim-step mb-8">
        <p className="font-script text-3xl leading-none text-saffron-deep sm:text-4xl">Your</p>
        <h1 className="text-[clamp(40px,8vw,72px)] font-black leading-[0.95] tracking-[-0.03em] text-cocoa">Orders</h1>
        {orders.length > 0 && (
          <p className="mt-3 text-[15px] font-medium text-cocoa/60">
            {orders.length} order{orders.length === 1 ? "" : "s"}
            {spent > 0 && (
              <>
                {" "}· {currency}
                {formatPrice(spent)} of good food so far
              </>
            )}
          </p>
        )}
      </header>

      {failed ? (
        <p role="alert" className="rounded-[28px] bg-white px-6 py-10 text-center font-semibold text-cocoa/60">
          We can&apos;t load your orders right now. Please try again in a moment.
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-[28px] bg-white px-6 py-14 text-center shadow-[0_2px_20px_rgba(74,36,22,0.05)]">
          <p className="text-2xl font-black text-cocoa">No orders yet</p>
          <p className="mt-1 font-medium text-cocoa/60">When you order while logged in, it shows up here.</p>
          <Link
            href="/#menu"
            className="mt-6 inline-block rounded-full bg-saffron px-8 py-3.5 text-sm font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)]"
          >
            Browse the menu
          </Link>
        </div>
      ) : (
        <div className="space-y-10">
          {active.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-black tracking-tight text-cocoa">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-saffron" /> In progress
              </h2>
              <ul className="mt-4 space-y-4">
                {active.map((o) => (
                  <OrderRow key={o.id} order={o} {...reorderFor(o)} />
                ))}
              </ul>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="text-xl font-black tracking-tight text-cocoa">Past orders</h2>
              <ul className="mt-4 space-y-4">
                {past.map((o) => (
                  <OrderRow key={o.id} order={o} {...reorderFor(o)} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </Shell>
  );
}
