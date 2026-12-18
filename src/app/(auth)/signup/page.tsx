import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthSwitcher from "@/components/auth/AuthSwitcher";
import { getCurrentUser, homeFor } from "@/lib/auth";

export const metadata: Metadata = { title: "Create an account | Talent Yummy Bite" };

// /login and /signup render the same sliding card; the URL picks the panel.
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));
  const { next } = await searchParams;
  return <AuthSwitcher next={next} />;
}
