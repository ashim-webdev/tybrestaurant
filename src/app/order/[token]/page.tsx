/** /order/<token> — an order's confirmation and live tracker. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrderView from "@/components/checkout/OrderView";
import Shell from "@/components/checkout/Shell";
import Link from "next/link";
import { getOrderByToken, type Order } from "@/lib/orders";

export const metadata: Metadata = { title: "Your order | Talent Yummy Bite", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { token } = await params;
  let order: Order | null;
  try {
    order = await getOrderByToken(token);
  } catch (err) {
    console.error("[order] could not load order:", err);
    return (
      <Shell>
        <div className="mx-auto grid min-h-[50vh] max-w-md place-items-center text-center">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-cocoa">We can&apos;t load your order right now</h1>
            <p className="mt-2 font-medium text-cocoa/60">It&apos;s safe with us. Please try again in a moment.</p>
            <Link
              href={`/order/${token}`}
              className="mt-6 inline-block rounded-full bg-saffron px-7 py-3 text-sm font-extrabold uppercase tracking-wide text-cocoa"
            >
              Try again
            </Link>
          </div>
        </div>
      </Shell>
    );
  }
  if (!order) notFound();
  const isNew = (await searchParams).new === "1";
  return (
    <Shell
      waTopics={[
        { label: `Ask about order ${order.code}`, text: `Hello Talent Yummy Bite, I'm asking about my order ${order.code}.` },
        { label: "Change my order", text: `Hello Talent Yummy Bite, I'd like to change my order ${order.code}.` },
        { label: "Where is my food?", text: `Hello Talent Yummy Bite, can you give me an update on order ${order.code}?` },
      ]}
    >
      <OrderView order={order} isNew={isNew} />
    </Shell>
  );
}
