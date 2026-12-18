/**
 * PRICE BADGE — the round "PRICE ₦2,500" sticker.
 *   variant "brush": the saffron hero badge with a rough, painted edge
 *   variant "plain": the white circle that sits on each menu card
 * Everything inside is sized in % of the badge, so it scales with its width.
 * `oldPrice` is optional: when given, it shows struck through underneath.
 */
import { currency, formatPrice } from "@/lib/menu";

type Props = {
  price: number;
  oldPrice?: number;
  unit?: string; // e.g. "per piece", shown small under the price
  variant?: "brush" | "plain";
  className?: string;
};

export default function PriceBadge({ price, oldPrice, unit, variant = "plain", className = "" }: Props) {
  const brush = variant === "brush";
  const text = formatPrice(price);
  const size = text.length >= 5 ? "text-[20cqw]" : "text-[25cqw]";
  return (
    <div
      className={`cq aspect-square ${className}`}
      aria-label={`Price ${currency}${text}${unit ? ` ${unit}` : ""}${oldPrice ? `, was ${currency}${formatPrice(oldPrice)}` : ""}`}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
        {brush && (
          <filter id="brush-edge" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="5" />
          </filter>
        )}
        <circle
          cx="50"
          cy="50"
          r={brush ? 46 : 48}
          fill={brush ? "#F0A63A" : "#FFFFFF"}
          filter={brush ? "url(#brush-edge)" : undefined}
          style={brush ? undefined : { filter: "drop-shadow(0 1px 2px rgba(74,36,22,.12))" }}
        />
      </svg>
      <div className="relative flex h-full flex-col items-center justify-center text-cocoa">
        <span className="text-[13cqw] font-semibold uppercase leading-none tracking-wide">Price</span>
        <span className={`mt-[3cqw] ${size} font-black leading-none tracking-tight`}>
          <span className="mr-[1cqw] align-top text-[0.55em]">{currency}</span>
          {text}
        </span>
        {unit && (
          <span className="mt-[4cqw] text-[11.5cqw] font-bold uppercase leading-none tracking-wide text-cocoa">{unit}</span>
        )}
        {oldPrice && (
          <span className="mt-[3cqw] font-script text-[11cqw] leading-none text-cocoa/70 line-through">
            {currency}
            {formatPrice(oldPrice)}
          </span>
        )}
      </div>
    </div>
  );
}
