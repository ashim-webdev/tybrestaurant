"use client";
/**
 * AUTH SWITCHER — the login page and the sign-up page as two full screens
 * side by side.
 *
 *   "Create an account": the whole login page slides out to the left while
 *   the whole sign-up page slides in from the right. "Log in" does the reverse.
 *
 * Switching only changes the URL (/login ⇄ /signup) with history.pushState,
 * so there is no page load, the browser's Back button slides back, and both
 * addresses still work when opened directly. The page that is off screen is
 * `inert`, so it can't be tabbed into or read out, and the page height
 * follows whichever one is showing.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/Logo";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

type Mode = "login" | "signup";

const copy: Record<Mode, { title: string; subtitle: string; doc: string }> = {
  login: { title: "Welcome back", subtitle: "Log in to your Talent Yummy Bite account.", doc: "Log in | Talent Yummy Bite" },
  signup: { title: "Create your account", subtitle: "Order faster next time.", doc: "Create an account | Talent Yummy Bite" },
};

const DURATION = 750;
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const linkClass = "font-extrabold text-cocoa underline decoration-saffron decoration-2 underline-offset-4";

export default function AuthSwitcher({ next }: { next?: string }) {
  const mode: Mode = usePathname() === "/signup" ? "signup" : "login";
  const refs = { login: useRef<HTMLElement>(null), signup: useRef<HTMLElement>(null) };
  const [height, setHeight] = useState<number>();

  // The track is as tall as the page that's showing (its content can grow).
  useLayoutEffect(() => {
    const el = refs[mode].current;
    if (!el) return;
    setHeight(el.offsetHeight);
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    document.title = copy[mode].doc;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [mode]);

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
  const go = (to: Mode) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let "open in new tab" work
    e.preventDefault();
    window.history.pushState(null, "", to === "signup" ? "/signup" : loginHref);
  };

  const page = (m: Mode, form: React.ReactNode, footer: React.ReactNode) => (
    <section
      ref={refs[m]}
      inert={m !== mode}
      aria-hidden={m !== mode}
      className="grid min-h-screen w-1/2 shrink-0 place-items-center px-5 pb-8 pt-[68px] sm:pb-10 sm:pt-24"
    >
      <div className="anim-auth w-full max-w-[420px]">
        <div className="rounded-[28px] bg-white px-7 pb-8 pt-6 shadow-[0_2px_20px_rgba(74,36,22,0.06)] sm:px-9">
          <Link href="/" aria-label="Back to the menu" className="mx-auto mt-2 block w-fit">
            <Logo id={`auth-logo-${m}`} className={m === "signup" ? "h-16 w-16" : "h-20 w-20"} />
          </Link>
          <h1 className="mt-4 text-center text-2xl font-black tracking-tight text-cocoa">{copy[m].title}</h1>
          <p className="mt-1 text-center text-sm font-medium text-cocoa/70">{copy[m].subtitle}</p>
          {form}
        </div>
        <p className="mt-5 text-center text-sm font-medium text-cocoa/80">{footer}</p>
      </div>
    </section>
  );

  return (
    <main className="relative overflow-hidden bg-[#F4F1EC]">
      {/* Stays put while the two pages slide past. */}
      <Link
        href="/"
        className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-white py-2 pl-3 pr-4 text-[13px] font-extrabold uppercase tracking-wide text-cocoa shadow-[0_2px_10px_rgba(74,36,22,0.08)] transition hover:-translate-x-0.5 hover:shadow-[0_4px_14px_rgba(74,36,22,0.12)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-saffron/40 sm:left-6 sm:top-6"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Back to home
      </Link>
      <div
        className="flex w-[200%] items-start transition-[transform,height] motion-reduce:transition-none"
        style={{
          height,
          transform: mode === "signup" ? "translateX(-50%)" : "translateX(0)",
          transitionDuration: `${DURATION}ms`,
          transitionTimingFunction: EASE,
        }}
      >
        {page(
          "login",
          <LoginForm next={next} />,
          <>
            New here?{" "}
            <a href="/signup" onClick={go("signup")} className={linkClass}>
              Create an account
            </a>
          </>,
        )}
        {page(
          "signup",
          <SignupForm />,
          <>
            Already have an account?{" "}
            <a href={loginHref} onClick={go("login")} className={linkClass}>
              Log in
            </a>
          </>,
        )}
      </div>
    </main>
  );
}
