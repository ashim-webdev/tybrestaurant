/** /checkout — see components/checkout/CheckoutView.tsx. */
import type { Metadata } from "next";
import CheckoutView from "@/components/checkout/CheckoutView";
import Shell from "@/components/checkout/Shell";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Checkout | Talent Yummy Bite", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await getCurrentUser().catch(() => null);
  return (
    <Shell waRaised waTopics={[
        { label: "Help me with my order", text: "Hello Talent Yummy Bite, I need help placing my order." },
        { label: "Do you deliver to my area?", text: "Hello Talent Yummy Bite, do you deliver to my area? I'm at: " },
      ]}>
      <CheckoutView prefill={{ name: user?.name, email: user?.email, phone: user?.phone }} />
    </Shell>
  );
}
