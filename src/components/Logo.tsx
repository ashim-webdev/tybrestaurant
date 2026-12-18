/**
 * LOGO — the Talent Yummy Bite round badge.
 *
 * A cocoa ring with the menu written round it, a saffron centre with a bite
 * taken out of the top right, and "TALENT / Yummy / BITE" in the middle.
 * Drawn as inline SVG so it stays sharp at any size and uses the site's own
 * fonts (Montserrat and Damion, loaded in layout.tsx).
 *
 * `id` must be unique on the page: it names the SVG mask and the ring path.
 * The exported files (SVG with embedded fonts, PNGs) live in
 * HHL Main Website/Documents/talent-yummy-bite-logos/.
 */
type Props = { id: string; className?: string; title?: string };

const ink = "#4A2416";
const saffron = "#F0A63A";
const sans = "var(--font-montserrat), Montserrat, sans-serif";
const script = "var(--font-damion), Damion, cursive";

export default function Logo({ id, className = "", title = "Talent Yummy Bite" }: Props) {
  const mask = `${id}-bite`;
  const ring = `${id}-ring`;
  return (
    <svg viewBox="0 0 300 300" className={className} role="img" aria-label={title}>
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="300">
          <rect width="300" height="300" fill="#fff" />
          <circle cx="236" cy="78" r="22" fill="#000" />
          <circle cx="252" cy="104" r="17" fill="#000" />
          <circle cx="212" cy="60" r="15" fill="#000" />
        </mask>
        <path id={ring} d="M150,150 m-118,0 a118,118 0 1,1 236,0 a118,118 0 1,1 -236,0" />
      </defs>
      <circle cx="150" cy="150" r="146" fill={ink} />
      <circle cx="150" cy="150" r="102" fill={saffron} mask={`url(#${mask})`} />
      <text fontFamily={sans} fontWeight={800} fontSize={17} fill={saffron} letterSpacing={3}>
        <textPath href={`#${ring}`} textLength={725} lengthAdjust="spacing">
          SHAWARMA ★ BURGERS ★ MEALS ★ SIDES ★ DRINKS ★
        </textPath>
      </text>
      <text x="150" y="112" textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={18} letterSpacing={7} fill={ink}>
        TALENT
      </text>
      <text x="150" y="170" textAnchor="middle" fontFamily={script} fontSize={66} fill={ink}>
        Yummy
      </text>
      <text x="152" y="214" textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={38} letterSpacing={9} fill={ink}>
        BITE
      </text>
    </svg>
  );
}
