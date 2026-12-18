/**
 * TICKET — the order summary drawn as a paper order ticket: perforation lines
 * with half-circle notches, and a torn zig-zag bottom edge.
 * Used on /checkout (editable lines) and on the order tracking page.
 *
 * Put <Perforation /> between parts of the ticket. The ticket is split into
 * white pieces at each one, and the perforation strip between them is white
 * except for two transparent half-circles at its edges. The notches are real
 * holes, so the page shows through and the drop shadow follows their shape.
 */
import { Children, isValidElement } from "react";
import Logo from "@/components/Logo";

export function Ticket({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  // Split the children into pieces at each <Perforation />.
  const pieces: React.ReactNode[][] = [[]];
  for (const child of Children.toArray(children)) {
    if (isValidElement(child) && (child.type as { isPerforation?: boolean }).isPerforation) pieces.push([]);
    else pieces[pieces.length - 1].push(child);
  }

  return (
    <div className={`relative drop-shadow-[0_2px_4px_rgba(74,36,22,0.07)] ${className}`}>
      {pieces.map((piece, i) => (
        <div key={i}>
          {i > 0 && <PerforationStrip />}
          <div className={`bg-white px-6 ${i === 0 ? "rounded-t-[28px] pt-6" : "pt-4"} ${i === pieces.length - 1 ? "pb-6" : "pb-4"}`}>{piece}</div>
        </div>
      ))}
      <div aria-hidden className="ticket-tear h-4 w-full" />
    </div>
  );
}

/** Marks where the ticket is perforated. Rendered by <Ticket> as a notched strip. */
export function Perforation() {
  return null;
}
// Checked by flag, not identity, so it still works after a hot reload.
Perforation.isPerforation = true;

function PerforationStrip() {
  return (
    <div aria-hidden className="ticket-perforation relative h-6">
      <span className="absolute inset-x-6 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-cocoa/15" />
    </div>
  );
}

export function TicketHead({ title, meta }: { title: string; meta: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Logo id="ticket-logo" className="h-12 w-12 shrink-0" />
      <div className="min-w-0">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-cocoa/50">{title}</p>
        <p className="truncate text-sm font-bold text-cocoa">{meta}</p>
      </div>
    </div>
  );
}
