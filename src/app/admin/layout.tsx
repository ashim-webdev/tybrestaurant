import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Menu admin | Talent Yummy Bite",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#F4F1EC]">{children}</div>;
}
