/**
 * FLY TO CART — copies a dish photo and sends the copy along a curve into
 * the cart button, shrinking and fading as it goes. Resolves when it lands
 * (straight away for people who prefer reduced motion).
 */
export const CART_TARGET_ID = "cart-button";

export function flyToCart(source: HTMLElement | null): Promise<void> {
  const target = document.getElementById(CART_TARGET_ID);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!source || !target || reduced) return Promise.resolve();

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (from.width === 0) return Promise.resolve();

  const ghost = source.cloneNode(true) as HTMLElement;
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: "0",
    zIndex: "80",
    pointerEvents: "none",
    willChange: "transform, opacity",
    transformOrigin: "center center",
  });
  ghost.setAttribute("aria-hidden", "true");
  document.body.appendChild(ghost);

  // Move centre to centre; the middle keyframe lifts it for an arc.
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const end = Math.max(0.08, Math.min(0.2, (to.width * 0.9) / from.width));
  const lift = Math.min(160, Math.abs(dy) * 0.35 + 60);

  const anim = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: "translate(0, -14px) scale(1.06)", opacity: 1, offset: 0.12 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.45 - lift}px) scale(${(1 + end) / 2.4})`, opacity: 0.95, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 0.35 },
    ],
    { duration: 850, easing: "cubic-bezier(0.55, 0, 0.45, 1)", fill: "forwards" },
  );

  return anim.finished.then(
    () => ghost.remove(),
    () => ghost.remove(),
  );
}
