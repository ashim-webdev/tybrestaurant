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

export const metadata: Metadata = {
  title: "Talent Yummy Bite | Shawarma, Burgers, Meals & Sides",
  description:
    "Shawarma, burgers, jollof spaghetti, noodles, fries, plantain, puff puff and chilled drinks from Talent Yummy Bite. See the menu and order now.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${damion.variable}`}>
      <body className="font-sans">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
