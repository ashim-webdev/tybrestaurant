import CartButton from "@/components/cart/CartButton";
import ItemPanel from "@/components/cart/ItemPanel";
import WhatsAppWidget from "@/components/whatsapp/WhatsAppWidget";
import AccountBar from "@/components/AccountBar";
import Hero from "@/components/Hero";
import CategoryCarousel from "@/components/CategoryCarousel";
import Footer from "@/components/Footer";
import { getMenu } from "@/lib/dishes";

// Rendered per request: the menu includes dishes added in /admin (MongoDB),
// and the account bar depends on who is logged in.
export const dynamic = "force-dynamic";

export default async function Home() {
  const categories = await getMenu();
  return (
    <main className="overflow-hidden">
      <CartButton />
      <ItemPanel />
      <WhatsAppWidget />
      <AccountBar />
      <Hero />
      {/* One carousel per menu category; every other one sits on the white wave band. */}
      <div id="menu">
        {categories.map((c, i) => (
          <CategoryCarousel key={c.slug} category={c} order={i} band={i % 2 === 0} />
        ))}
      </div>
      <Footer />
    </main>
  );
}
