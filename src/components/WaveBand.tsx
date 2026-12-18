/**
 * WAVE BAND — the white, wavy ribbon behind the menu carousel.
 * Its top and bottom edges slowly morph, as in the video. All three paths
 * share the same commands, so SVG can tween between them.
 */
const A =
  "M0,90 C150,20 300,150 500,80 C700,10 850,130 1000,60 L1000,940 C850,1000 700,880 500,950 C300,1010 150,900 0,960 Z";
const B =
  "M0,60 C150,130 300,30 500,100 C700,160 850,40 1000,100 L1000,970 C850,900 700,1000 500,920 C300,870 150,990 0,930 Z";
const C =
  "M0,110 C150,60 300,90 500,50 C700,110 850,90 1000,40 L1000,920 C850,960 700,940 500,990 C300,950 150,930 0,980 Z";

export default function WaveBand() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path d={A} fill="#FFFFFF">
        <animate
          attributeName="d"
          dur="9s"
          repeatCount="indefinite"
          values={`${A};${B};${C};${A}`}
          keyTimes="0;0.33;0.66;1"
          calcMode="spline"
          keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1"
        />
      </path>
    </svg>
  );
}
