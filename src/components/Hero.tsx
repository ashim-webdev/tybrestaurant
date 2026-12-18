/**
 * HERO — Talent Yummy Bite's featured Special Shawarma.
 *
 * Two layouts from one set of elements:
 *
 *  • Phones and tablets (< 1024px): a normal stacked column. Logo and price badge
 *    share the top row, then the dish photo, title, description card and
 *    full-width buttons. Text sizes are clamped so nothing gets tiny or runs
 *    off the screen.
 *
 *  • Tablet and up (lg:): the design's fixed-ratio "artboard" (336 × 300, the
 *    proportions of the reference video) with every piece absolutely placed,
 *    sized in cqw (1 cqw = 1% of the artboard width). The artboard shrinks to
 *    the window height so the whole hero fits on the first screen.
 *
 * Entrance: the dish slides in from the left while the copy slides in from
 * the right, then the price badge rolls in (see globals.css).
 */
import Image from "next/image";
import Logo from "./Logo";
import PriceBadge from "./PriceBadge";
import OrderButton from "./cart/OrderButton";
import { brand, categories, featured } from "@/lib/menu";

// "Order now" adds the same Special Shawarma as its card in the menu.
const shawarma = categories.find((c) => c.slug === "shawarma");
const special = shawarma?.items.find((i) => i.slug === "special-shawarma");

const orderClass =
  "flex-1 whitespace-nowrap rounded-full bg-saffron px-4 py-3.5 text-center text-[13px] font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:-translate-y-0.5 hover:bg-saffron-deep lg:flex-none lg:px-[4.4cqw] lg:py-[1.7cqw] lg:text-[max(7px,1.6cqw)]";

export default function Hero() {
  const f = featured;
  return (
    <section id="hero" className="relative flex w-full items-center justify-center lg:min-h-[100svh] lg:py-8">
      <div className="cq relative w-full max-w-[1040px] px-5 pb-12 pt-5 lg:aspect-[336/300] lg:w-[min(100%,1040px,calc((100svh-4rem)*1.12))] lg:p-0">
        {/* Logo */}
        <a
          href="#hero"
          aria-label={`${brand.name}, back to top`}
          className="anim-copy relative z-20 block w-[clamp(84px,24cqw,112px)] drop-shadow-[0_4px_10px_rgba(74,36,22,0.18)] lg:absolute lg:left-[3%] lg:top-[2.5%] lg:w-[15%]"
        >
          <Logo id="hero-logo" className="h-auto w-full" title={brand.name} />
        </a>

        {/* Price badge */}
        <PriceBadge
          variant="brush"
          price={f.price}
          className="anim-badge absolute right-4 top-3 w-[clamp(92px,28cqw,130px)] lg:left-[76%] lg:right-auto lg:top-[3%] lg:w-[19%]"
        />

        {/* Dish */}
        <div id="hero-dish" className="anim-dish relative mx-auto mt-3 w-[min(94%,440px)] lg:absolute lg:left-[-2%] lg:top-[18%] lg:mt-0 lg:w-[53%]">
          <Image
            src={f.image}
            alt="Special shawarma on a black tray with sauces, fries and cucumber"
            width={800}
            height={800}
            priority
            sizes="(max-width: 1023px) 94vw, (max-width: 1040px) 53vw, 552px"
            className="h-auto w-full -rotate-6 drop-shadow-[0_10px_14px_rgba(60,30,10,0.18)]"
          />
        </div>

        {/* Copy */}
        <div className="anim-copy relative mx-auto mt-4 w-full max-w-[560px] lg:mx-0 lg:max-w-none lg:absolute lg:left-[51%] lg:top-[25%] lg:mt-0 lg:w-[46%]">
          <p className="font-script text-[clamp(30px,10cqw,44px)] leading-[0.8] text-cocoa lg:text-[8cqw]">{f.kicker}</p>
          <h1 className="text-[clamp(44px,15.5cqw,72px)] font-black leading-[0.95] tracking-[-0.03em] text-cocoa lg:text-[9.4cqw]">
            {f.name}
          </h1>

          <p className="mt-2 text-[clamp(11px,3.3cqw,14px)] font-semibold uppercase tracking-[0.14em] text-cocoa/70 lg:mt-[1.6cqw] lg:text-[max(8px,2.1cqw)]">
            Chicken · Beef · Sausages
          </p>

          <figure className="mt-5 rounded-3xl bg-white px-5 py-4 shadow-[0_2px_10px_rgba(74,36,22,0.05)] lg:mt-[5cqw] lg:rounded-[3.6cqw] lg:px-[3.2cqw] lg:py-[3cqw]">
            <figcaption className="text-[13px] font-extrabold uppercase tracking-wide text-cocoa lg:text-[max(8px,1.9cqw)]">
              {f.cardTitle}
            </figcaption>
            <p className="mt-2 text-[14px] font-medium leading-[1.5] text-cocoa/90 lg:mt-[2cqw] lg:text-[max(8px,1.75cqw)] lg:leading-[1.45]">
              {f.cardText}
            </p>
          </figure>

          <div className="mt-6 flex gap-3 lg:mt-[4.5cqw] lg:gap-[3cqw]">
            {shawarma && special ? (
              <OrderButton
                item={special}
                category={{ slug: shawarma.slug, title: shawarma.title }}
                photoId="hero-dish"
                className={orderClass}
              />
            ) : (
              <a href="#shawarma" className={orderClass}>
                Order now
              </a>
            )}
            <a
              href="#menu"
              className="flex-1 whitespace-nowrap rounded-full border border-saffron bg-white px-4 py-3.5 text-center text-[13px] font-extrabold uppercase tracking-wide text-cocoa transition hover:-translate-y-0.5 hover:bg-saffron/15 lg:flex-none lg:px-[4.4cqw] lg:py-[1.7cqw] lg:text-[max(7px,1.6cqw)]"
            >
              See the menu
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
