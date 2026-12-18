/**
 * ACCOUNT BAR — the slim strip above the hero: "Log in / Sign up" for
 * visitors, "My account" (and "Admin" for admins) once logged in.
 */
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

const pill =
  "rounded-full px-4 py-2 text-[13px] font-extrabold uppercase tracking-wide transition hover:-translate-y-0.5";

export default async function AccountBar() {
  const user = await getCurrentUser();
  return (
    <nav aria-label="Account" className="relative z-30 mx-auto flex w-full max-w-[1040px] items-center justify-end gap-2 py-0 pl-5 pr-[76px] pt-3 sm:pr-[92px]">
      {user ? (
        <>
          <span className="mr-1 hidden text-sm font-semibold text-cocoa/70 sm:inline">Hi, {user.name.split(" ")[0]}</span>
          {user.role === "admin" && (
            <Link href="/admin" className={`${pill} bg-cocoa text-[#F6DDB5] hover:bg-cocoa/90`}>
              Admin
            </Link>
          )}
          <Link href="/orders" className={`${pill} text-cocoa hover:bg-white`}>
            My orders
          </Link>
          <Link href="/account" className={`${pill} border border-saffron bg-white text-cocoa`}>
            My account
          </Link>
        </>
      ) : (
        <>
          <Link href="/login" className={`${pill} text-cocoa hover:bg-white`}>
            Log in
          </Link>
          <Link href="/signup" className={`${pill} bg-saffron text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] hover:bg-saffron-deep`}>
            Sign up
          </Link>
        </>
      )}
    </nav>
  );
}
