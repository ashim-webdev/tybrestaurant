/**
 * ROOT LAYOUT — loads the two fonts used in the reference design.
 *   Montserrat (500–900) → `font-sans`, the heavy "Biryani" headings and body
 *   Damion               → `font-script`, the brush script ("Mutton", "Biryani")
 */
import { CartProvider } from "@/components/cart/CartProvider";
import type { Metadata } from "next";
import { Damion, Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
  display: "swap",
});

const damion = Damion({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-damion",
  display: "swap",
});

// The live address. Set SITE_URL in Vercel when a custom domain is added.
const siteUrl = process.env.SITE_URL || "https://tybrestaurant.vercel.app";

const description =
  "Shawarma, burgers, jollof spaghetti, noodles, fries, plantain, puff puff and chilled drinks from Talent Yummy Bite. See the menu and order now.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Talent Yummy Bite | Shawarma, Burgers, Meals & Sides",
  description,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Talent Yummy Bite",
    title: "Talent Yummy Bite | Shawarma, Burgers, Meals & Sides",
    description,
    images: [{ url: "/img/logo.png", alt: "Talent Yummy Bite" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${montserrat.variable} ${damion.variable}`}>
      <body className="font-sans">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
