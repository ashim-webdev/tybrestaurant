/**
 * FOOTER — the cluster of small saffron social tiles, a large Pinterest
 * tile and the handle in heavy caps, as at the bottom of the reference.
 */
import { brand } from "@/lib/menu";
import Logo from "./Logo";

const small = [
  { label: "TikTok", d: "M16 3c.3 2.3 1.7 3.9 4 4.1v3c-1.5 0-2.8-.4-4-1.2V15a6 6 0 1 1-6-6v3.1a3 3 0 1 0 3 2.9V3h3Z" },
  { label: "Instagram", d: "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0 7.4a2.9 2.9 0 1 1 0-5.8 2.9 2.9 0 0 1 0 5.8ZM17.3 5.6a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 3c-2.4 0-2.7 0-3.7.1C5 3.2 3.2 5 3.1 8.3 3 9.3 3 9.6 3 12s0 2.7.1 3.7c.1 3.3 1.9 5.1 5.2 5.2 1 .1 1.3.1 3.7.1s2.7 0 3.7-.1c3.3-.1 5.1-1.9 5.2-5.2.1-1 .1-1.3.1-3.7s0-2.7-.1-3.7C20.8 5 19 3.2 15.7 3.1 14.7 3 14.4 3 12 3Z" },
  { label: "YouTube", d: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z" },
  { label: "LinkedIn", d: "M6.9 8.9H3.6V20h3.3V8.9ZM5.3 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM20.4 13.6c0-3-1.6-4.9-4.2-4.9-1.5 0-2.5.8-2.9 1.6V8.9H10V20h3.3v-5.5c0-1.4.3-2.8 2-2.8s1.8 1.6 1.8 2.9V20h3.3v-6.4Z" },
  { label: "Facebook", d: "M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V2h-2.6C11.3 2 10.5 3.6 10.5 6.1V8H8v3h2.5v11H14V11h2.6l.4-3H14Z" },
];
const pinterest =
  "M12.3 2C6.8 2 4 5.9 4 9.2c0 2 .8 3.7 2.4 4.4.3.1.5 0 .6-.3l.2-.9c.1-.3 0-.4-.2-.7-.5-.6-.8-1.3-.8-2.4 0-3 2.3-5.8 5.9-5.8 3.2 0 5 2 5 4.6 0 3.5-1.5 6.4-3.8 6.4-1.3 0-2.2-1-1.9-2.3.4-1.5 1.1-3.2 1.1-4.3 0-1-.5-1.8-1.6-1.8-1.3 0-2.3 1.3-2.3 3.1 0 1.1.4 1.9.4 1.9l-1.5 6.4c-.4 1.9-.1 4.2 0 4.4 0 .1.2.2.3.1.1-.2 1.5-1.9 2-3.6l.8-3c.4.7 1.5 1.4 2.7 1.4 3.6 0 6-3.2 6-7.6C20 5.1 17.1 2 12.3 2Z";

function Tile({ d, label, big = false }: { d: string; label: string; big?: boolean }) {
  return (
    <a
      href="#"
      aria-label={label}
      className={`grid place-items-center bg-saffron text-cocoa transition hover:bg-saffron-deep ${
        big ? "h-[8cqw] w-[8cqw] max-h-[60px] max-w-[60px] rounded-[1.6cqw]" : "h-[3.6cqw] w-[3.6cqw] max-h-[26px] max-w-[26px] rounded-[0.6cqw]"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-[62%] w-[62%]" fill="currentColor" aria-hidden>
        <path d={d} />
      </svg>
    </a>
  );
}

export default function Footer() {
  return (
    <footer id="order" className="cq mx-auto w-full max-w-[1040px] pb-[6%] pt-[2%]">
      <div className="flex items-end justify-center gap-[2.2cqw]">
        <Logo id="footer-logo" className="h-[clamp(64px,15cqw,120px)] w-[clamp(64px,15cqw,120px)] shrink-0" title={brand.name} />
        <div className="grid grid-cols-[auto_auto] items-end gap-[1.6cqw]">
          <div className="flex flex-col gap-[1.4cqw]">
            <span className="h-[3.6cqw] max-h-[26px]" />
            <Tile {...small[3]} />
            <Tile {...small[4]} />
          </div>
          <div className="flex flex-col gap-[1.6cqw]">
            <div className="flex gap-[1.4cqw]">
              <Tile {...small[0]} />
              <Tile {...small[1]} />
              <Tile {...small[2]} />
            </div>
            <Tile d={pinterest} label="Pinterest" big />
          </div>
        </div>
        <p className="pb-[1.6cqw] text-[min(5cqw,40px)] font-black uppercase leading-none tracking-tight text-cocoa">
          {brand.handle}
        </p>
      </div>
    </footer>
  );
}
