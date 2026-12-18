"use client";
/** ADD CATEGORY FORM — a new menu section: name, optional card label and note. */
import { useActionState, useEffect, useRef } from "react";
import { addCategory, type CategoryState } from "@/app/admin/actions";

const input =
  "mt-1.5 w-full rounded-2xl border bg-[#FAF8F5] px-4 py-3 text-[15px] text-cocoa outline-none transition focus:border-saffron focus:ring-4 focus:ring-saffron/25";

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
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

export default function AddCategoryForm({ disabled }: { disabled?: boolean }) {
  const [state, action, pending] = useActionState<CategoryState, FormData>(addCategory, {});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);
  const f = state.fields ?? {};
  const border = (err?: string) => (err ? "border-red-400" : "border-cocoa/15");

  return (
    <form ref={formRef} action={action} noValidate>
      <fieldset disabled={disabled || pending} className="space-y-5 disabled:opacity-60">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Category name" error={f.title} hint='The big heading, e.g. "Small Chops".'>
            <input name="title" maxLength={30} placeholder="e.g. Small Chops" className={`${input} ${border(f.title)}`} />
          </Field>
          <Field label="Card label (optional)" error={f.kicker} hint="Small script word on each card. Defaults to the name.">
            <input name="kicker" maxLength={20} placeholder="e.g. Snack" className={`${input} ${border(f.kicker)}`} />
          </Field>
          <Field label="Note (optional)" error={f.note} hint="A short line under the heading.">
            <input name="note" maxLength={80} placeholder="e.g. Prices are per pack" className={`${input} ${border(f.note)}`} />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button className="rounded-full bg-saffron px-8 py-3.5 text-sm font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:bg-saffron-deep">
            {pending ? "Saving…" : "Add category"}
          </button>
          <p role="status" aria-live="polite" className={`text-sm font-semibold ${state.ok ? "text-green-700" : "text-red-700"}`}>
            {state.ok ? state.message : state.error}
          </p>
        </div>
      </fieldset>
    </form>
  );
}
