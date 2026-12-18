/** Shared field styles for the login and sign-up forms (see AuthSwitcher). */
export const inputClass =
  "mt-1.5 w-full rounded-2xl border bg-[#FAF8F5] px-4 py-3 text-[15px] text-cocoa outline-none transition focus:border-saffron focus:ring-4 focus:ring-saffron/25";

export function AuthField({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-bold text-cocoa">
        {label}
        {children}
      </label>
      {error ? (
        <p className="mt-1.5 text-[13px] font-semibold text-red-700">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-[13px] font-medium text-cocoa/60">{hint}</p>
      )}
    </div>
  );
}

export const submitClass =
  "w-full rounded-full bg-saffron py-3.5 text-sm font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:bg-saffron-deep disabled:opacity-60";
