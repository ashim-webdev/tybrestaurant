/**
 * /admin/orders — orders as they come in, newest first. Each open order shows
 * one big "next step" button (Start cooking → Ready / Out for delivery →
 * Completed) plus Cancel; the customer's tracking page follows along.
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminHeader from "@/components/admin/AdminHeader";
import AutoRefresh from "@/components/admin/AutoRefresh";
import { updateOrderStatus } from "@/app/admin/actions";
import { getCurrentUser } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";
import { currency, formatPrice } from "@/lib/menu";
import { listOrders, orderStats, STATUS_LABEL, STEPS, type Order, type OrderFilter, type OrderStatus } from "@/lib/orders";

export const dynamic = "force-dynamic";

const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  preparing: "Start cooking",
  ready: "Mark ready to collect",
  on_the_way: "Send out for delivery",
  completed: "Mark completed",
};

const BADGE: Record<OrderStatus, string> = {
  received: "bg-saffron text-cocoa",
  preparing: "bg-[#F6DDB5] text-cocoa",
  ready: "bg-lilac text-cocoa",
  on_the_way: "bg-lilac text-cocoa",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

function ago(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

function StatusButton({ id, status, label, tone }: { id: string; status: OrderStatus; label: string; tone: "main" | "quiet" }) {
  return (
    <form action={updateOrderStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button
        className={
          tone === "main"
            ? "rounded-full bg-saffron px-5 py-2.5 text-sm font-extrabold text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:bg-saffron-deep"
            : "rounded-full px-4 py-2.5 text-sm font-bold text-cocoa/50 transition hover:bg-red-50 hover:text-red-700"
        }
      >
        {label}
      </button>
    </form>
  );
}

function OrderCard({ o }: { o: Order }) {
  const steps = STEPS[o.fulfilment];
  const next = steps[steps.indexOf(o.status) + 1];
  const open = o.status !== "completed" && o.status !== "cancelled";
  const count = o.items.reduce((n, l) => n + l.qty, 0);
  return (
    <article className={`rounded-[24px] bg-white p-5 shadow-[0_2px_20px_rgba(74,36,22,0.05)] ${o.status === "received" ? "ring-2 ring-saffron" : ""}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="font-mono text-lg font-black tracking-wider text-cocoa">{o.code}</p>
        <span className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${BADGE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
        <span className="rounded-full bg-[#F4F1EC] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-cocoa/70">
          {o.fulfilment === "delivery" ? "Delivery" : "Pickup"} · {o.payment === "cash" ? "Cash" : "Transfer"}
        </span>
        <span className="ml-auto text-xs font-bold text-cocoa/45">{ago(o.createdAt)}</span>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-[1fr_1.2fr]">
        <div className="text-sm">
          <p className="font-black text-cocoa">{o.customer.name}</p>
          <a href={`tel:${o.customer.phone.replace(/[^\d+]/g, "")}`} className="mt-0.5 inline-block font-bold text-saffron-deep underline-offset-2 hover:underline">
            {o.customer.phone}
          </a>
          {o.customer.email && <p className="font-medium text-cocoa/60">{o.customer.email}</p>}
          {o.fulfilment === "delivery" && (
            <p className="mt-2 font-semibold leading-snug text-cocoa/80">
              {o.address}
              {o.landmark && <span className="block font-medium text-cocoa/55">Near {o.landmark}</span>}
            </p>
          )}
          {o.notes && <p className="mt-2 rounded-xl bg-saffron/15 px-3 py-2 text-[13px] font-semibold text-cocoa/80">{o.notes}</p>}
        </div>
        <div>
          <ul className="divide-y divide-cocoa/10 text-sm">
            {o.items.map((l) => (
              <li key={l.key} className="flex justify-between gap-3 py-1.5">
                <span className="font-semibold text-cocoa">
                  <b>{l.qty}×</b> {l.name} <span className="text-xs font-medium text-cocoa/45">{l.category}</span>
                </span>
                <span className="shrink-0 font-bold text-cocoa">
                  {currency}
                  {formatPrice(l.unitPrice * l.qty)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex justify-between border-t-2 border-dashed border-cocoa/15 pt-2 text-sm font-black text-cocoa">
            <span>
              {count} item{count === 1 ? "" : "s"}
              {o.fulfilment === "delivery" && <span className="font-semibold text-cocoa/50"> + delivery fee</span>}
            </span>
            <span>
              {currency}
              {formatPrice(o.subtotal)}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-cocoa/10 pt-4">
        {open && next && <StatusButton id={o.id} status={next} label={NEXT_LABEL[next] ?? STATUS_LABEL[next]} tone="main" />}
        {open && <StatusButton id={o.id} status="cancelled" label="Cancel order" tone="quiet" />}
        <Link href={`/order/${o.token}`} target="_blank" className="ml-auto text-xs font-bold text-cocoa/50 underline-offset-2 hover:underline">
          Customer&apos;s tracking page ↗
        </Link>
      </div>
    </article>
  );
}

const FILTERS: { key: OrderFilter; label: string }[] = [
  { key: "open", label: "Open" },
  { key: "received", label: "New" },
  { key: "preparing", label: "In the kitchen" },
  { key: "ready", label: "Ready" },
  { key: "on_the_way", label: "On the way" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
];

type Stats = Awaited<ReturnType<typeof orderStats>>;

function countFor(stats: Stats | null, key: OrderFilter) {
  if (!stats) return undefined;
  if (key === "all") return stats.total;
  if (key === "open") return stats.open;
  return stats.byStatus[key] ?? 0;
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/orders");
  if (user.role !== "admin") redirect("/account");

  const sp = await searchParams;
  const filter: OrderFilter = FILTERS.some((f) => f.key === sp.status) ? (sp.status as OrderFilter) : "open";
  const q = (sp.q ?? "").slice(0, 60);

  let orders: Order[] = [];
  let stats: Stats | null = null;
  let failed = !hasDatabase();
  if (!failed) {
    try {
      [orders, stats] = await Promise.all([listOrders({ filter, q, limit: 100 }), orderStats()]);
    } catch (err) {
      console.error("[admin] could not load orders:", err);
      failed = true;
    }
  }
  const fresh = stats?.byStatus.received ?? 0;
  const href = (status: OrderFilter) => `/admin/orders?${new URLSearchParams({ status, ...(q ? { q } : {}) })}`;

  return (
    <>
      <AdminHeader name={user.name} active="orders" />
      <AutoRefresh seconds={20} />
      <main className="mx-auto max-w-6xl px-5 pb-20 pt-8">
        <div className="flex flex-wrap items-end gap-3">
          <h1 className="text-3xl font-black tracking-tight text-cocoa">Orders</h1>
          {fresh > 0 && <span className="mb-1 rounded-full bg-saffron px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-cocoa">{fresh} new</span>}
          <p className="mb-1 ml-auto text-xs font-semibold text-cocoa/45">Updates every 20 seconds</p>
        </div>

        {stats && (
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Orders today", value: String(stats.todayCount) },
              { label: "Sales today", value: `${currency}${formatPrice(stats.todaySales)}`, note: "Before delivery fees" },
              { label: "Open now", value: String(stats.open), hot: stats.open > 0 },
              { label: "All time", value: String(stats.total) },
            ].map((t) => (
              <div key={t.label} className={`rounded-[22px] p-4 ${t.hot ? "bg-saffron" : "bg-white shadow-[0_2px_20px_rgba(74,36,22,0.05)]"}`}>
                <dt className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-cocoa/55">{t.label}</dt>
                <dd className="mt-1 text-2xl font-black tracking-tight text-cocoa">{t.value}</dd>
                {t.note && <dd className="text-[11px] font-semibold text-cocoa/45">{t.note}</dd>}
              </div>
            ))}
          </dl>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <nav aria-label="Filter orders" className="-mx-1 flex flex-1 gap-1 overflow-x-auto px-1 pb-1">
            {FILTERS.map((f) => {
              const on = f.key === filter;
              const n = countFor(stats, f.key);
              return (
                <Link
                  key={f.key}
                  href={href(f.key)}
                  aria-current={on ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold transition ${
                    on ? "bg-cocoa text-[#F6DDB5]" : "bg-white text-cocoa hover:bg-cocoa/5"
                  }`}
                >
                  {f.label}
                  {n !== undefined && <span className={`text-xs ${on ? "opacity-70" : "text-cocoa/45"}`}>{n}</span>}
                </Link>
              );
            })}
          </nav>
          <form action="/admin/orders" className="flex w-full gap-2 sm:w-auto" role="search">
            <input type="hidden" name="status" value={filter} />
            <input
              name="q"
              defaultValue={q}
              placeholder="Code, name or phone"
              aria-label="Search orders"
              className="w-full rounded-full border border-cocoa/15 bg-white px-4 py-2 text-sm font-medium text-cocoa outline-none focus:border-saffron focus:ring-4 focus:ring-saffron/25 sm:w-56"
            />
            <button className="rounded-full bg-cocoa px-4 py-2 text-sm font-extrabold text-[#F6DDB5]">Search</button>
          </form>
        </div>

        {q && (
          <p className="mt-4 text-sm font-semibold text-cocoa/60">
            {orders.length} result{orders.length === 1 ? "" : "s"} for &ldquo;{q}&rdquo; ·{" "}
            <Link href={`/admin/orders?status=${filter}`} className="text-saffron-deep underline-offset-2 hover:underline">
              Clear search
            </Link>
          </p>
        )}

        {failed && (
          <div role="alert" className="mt-6 rounded-2xl border border-saffron bg-saffron/15 px-5 py-4 text-sm font-medium text-cocoa">
            <b>Could not load orders.</b> Check the database connection and try again.
          </div>
        )}

        <section className="mt-6 space-y-4">
          {orders.length === 0 && !failed && (
            <p className="rounded-[24px] bg-white px-6 py-10 text-center font-semibold text-cocoa/55">
              {q ? "No orders match that search." : filter === "open" ? "No open orders right now. New ones appear here by themselves." : "No orders here yet."}
            </p>
          )}
          {orders.map((o) => (
            <OrderCard key={o.id} o={o} />
          ))}
        </section>
      </main>
    </>
  );
}
