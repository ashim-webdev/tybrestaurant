/** SHELL — the slim top bar and paper background for /checkout and /order. */
import Link from "next/link";
import Logo from "@/components/Logo";
import WhatsAppWidget from "@/components/whatsapp/WhatsAppWidget";
import { brand } from "@/lib/menu";

type Props = {
  children: React.ReactNode;
  /** Quick WhatsApp messages for this page (defaults to the general ones). */
  waTopics?: { label: string; text: string }[];
  /** Lift the WhatsApp button above a sticky bottom bar on phones. */
  waRaised?: boolean;
};

export default function Shell({ children, waTopics, waRaised }: Props) {
  return (
    <div className="min-h-screen bg-[#F4F1EC]">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4">
        <Link href="/" aria-label={brand.name}>
          <Logo id="shell-logo" className="h-14 w-14" />
        </Link>
        <Link href="/#menu" className="rounded-full px-3 py-2 text-sm font-extrabold uppercase tracking-wide text-cocoa transition hover:bg-white">
          ← Menu
        </Link>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-32 pt-2 lg:pb-20">{children}</main>
      <WhatsAppWidget topics={waTopics} raised={waRaised} />
    </div>
  );
}
