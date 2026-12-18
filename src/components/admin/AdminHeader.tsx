/** ADMIN HEADER — logo, Menu / Orders tabs, the admin's name, View site, Log out. */
import Link from "next/link";
import Logo from "@/components/Logo";
import { logout } from "@/app/(auth)/actions";

export default function AdminHeader({ name, active }: { name: string; active: "menu" | "orders" }) {
  const tab = (on: boolean) =>
    `rounded-full px-4 py-2 text-sm font-extrabold transition ${on ? "bg-cocoa text-[#F6DDB5]" : "text-cocoa hover:bg-cocoa/5"}`;
  return (
    <header className="border-b border-cocoa/10 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-5 py-3">
        <Logo id="admin-logo" className="mr-1 h-11 w-11" />
        <nav aria-label="Admin" className="flex gap-1">
          <Link href="/admin" className={tab(active === "menu")} aria-current={active === "menu" ? "page" : undefined}>
            Menu
          </Link>
          <Link href="/admin/orders" className={tab(active === "orders")} aria-current={active === "orders" ? "page" : undefined}>
            Orders
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-sm font-semibold text-cocoa/60 md:inline">{name}</span>
          <Link href="/#menu" className="rounded-full px-4 py-2 text-sm font-bold text-cocoa transition hover:bg-cocoa/5">
            View site
          </Link>
          <form action={logout}>
            <button className="rounded-full border border-cocoa/15 px-4 py-2 text-sm font-bold text-cocoa transition hover:bg-cocoa/5">Log out</button>
          </form>
        </div>
      </div>
    </header>
  );
}
