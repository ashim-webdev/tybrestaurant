/**
 * /account — the customer's area. Logged-out visitors are sent to /login.
 * Admins can open it too, with a shortcut to the menu admin.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Logo from "@/components/Logo";
import { logout } from "@/app/(auth)/actions";
import { getCurrentUser } from "@/lib/auth";
import { currency, formatPrice } from "@/lib/menu";
import { ordersForUser, STATUS_LABEL, type Order } from "@/lib/orders";

export const metadata: Metadata = { title: "My account | Talent Yummy Bite", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const first = user.name.split(" ")[0];
  let orders: Order[] = [];
  try {
    orders = await ordersForUser(user.id, 3);
  } catch (err) {
    console.error("[account] could not load orders:", err);
  }

  return (
    <div className="min-h-screen bg-[#F4F1EC]">
      <header className="border-b border-cocoa/10 bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-3">
          <Link href="/" aria-label="Back to the menu">
            <Logo id="account-logo" className="h-11 w-11" />
          </Link>
          <p className="text-lg font-black tracking-tight text-cocoa">My account</p>
          <form action={logout} className="ml-auto">
            <button className="rounded-full border border-cocoa/15 px-4 py-2 text-sm font-bold text-cocoa transition hover:bg-cocoa/5">
              Log out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-20 pt-10">
        <p className="font-script text-4xl leading-none text-cocoa">Hello,</p>
        <h1 className="text-4xl font-black tracking-tight text-cocoa sm:text-5xl">{first}</h1>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <Link
            href="/#menu"
            className="group rounded-[24px] bg-saffron p-6 shadow-[0_3px_12px_rgba(240,166,58,0.3)] transition hover:-translate-y-0.5"
          >
            <p className="text-xl font-black text-cocoa">Browse the menu</p>
            <p className="mt-1 text-sm font-medium text-cocoa/80">Shawarma, burgers, meals, sides and drinks.</p>
            <p className="mt-5 text-sm font-extrabold uppercase tracking-wide text-cocoa">See the menu →</p>
          </Link>

          {user.role === "admin" && (
            <Link href="/admin" className="rounded-[24px] bg-cocoa p-6 text-[#F6DDB5] transition hover:-translate-y-0.5">
              <p className="text-xl font-black">Menu admin</p>
              <p className="mt-1 text-sm font-medium opacity-80">Add and remove dishes on the menu.</p>
              <p className="mt-5 text-sm font-extrabold uppercase tracking-wide">Open admin →</p>
            </Link>
          )}

          {orders.length > 0 && (
            <section className="rounded-[24px] bg-white p-6 shadow-[0_2px_20px_rgba(74,36,22,0.05)] sm:col-span-2">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-black text-cocoa">Recent orders</h2>
                <Link href="/orders" className="text-sm font-extrabold text-saffron-deep underline-offset-2 hover:underline">
                  See all →
                </Link>
              </div>
              <ul className="mt-3 divide-y divide-cocoa/10">
                {orders.map((o) => (
                  <li key={o.id}>
                    <Link href={`/order/${o.token}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 transition hover:opacity-75">
                      <span className="font-mono text-sm font-black tracking-wider text-cocoa">{o.code}</span>
                      <span className="text-xs font-semibold text-cocoa/50">
                        {new Date(o.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short" })} ·{" "}
                        {o.items.reduce((n, l) => n + l.qty, 0)} items
                      </span>
                      <span className="ml-auto rounded-full bg-[#F4F1EC] px-3 py-1 text-xs font-extrabold text-cocoa">{STATUS_LABEL[o.status]}</span>
                      <span className="w-20 text-right text-sm font-black text-cocoa">
                        {currency}
                        {formatPrice(o.subtotal)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-[24px] bg-white p-6 shadow-[0_2px_20px_rgba(74,36,22,0.05)] sm:col-span-2">
            <h2 className="text-lg font-black text-cocoa">Your details</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-bold text-cocoa/60">Name</dt>
                <dd className="mt-0.5 font-semibold text-cocoa">{user.name}</dd>
              </div>
              <div className="min-w-0">
                <dt className="font-bold text-cocoa/60">Email</dt>
                <dd className="mt-0.5 truncate font-semibold text-cocoa">{user.email}</dd>
              </div>
              <div>
                <dt className="font-bold text-cocoa/60">Phone</dt>
                <dd className="mt-0.5 font-semibold text-cocoa">{user.phone || "Not added"}</dd>
              </div>
            </dl>
            <p className="mt-5 text-xs font-semibold text-cocoa/50">
              Member since {new Date(user.createdAt).toLocaleDateString("en-NG", { month: "long", year: "numeric" })}
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
