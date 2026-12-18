"use client";
/**
 * ADD DISH FORM — the admin's form for a new menu item, with a live preview
 * of the card exactly as it will look on the site.
 *
 * The chosen photo is shrunk in the browser (longest side 1000 px, WebP,
 * transparency kept) before upload, so phone photos of several MB become
 * ~100–300 KB and stay well under the server's upload limit.
 */
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import DishCard from "@/components/DishCard";
import { addDish, type DishState } from "@/app/admin/actions";

type Cat = { slug: string; title: string; kicker: string };

const MAX_SIDE = 1000;

async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
  if (!blob) throw new Error("Could not read that image");
  return blob;
}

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

export default function AddDishForm({ categories, disabled }: { categories: Cat[]; disabled?: boolean }) {
  const [state, action, pending] = useActionState<DishState, FormData>(addDish, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoError, setPhotoError] = useState<string>();
  const [draft, setDraft] = useState({ category: categories[0]?.slug ?? "", name: "", price: "", unit: "", description: "" });

  // Clear the form after a successful save.
  useEffect(() => {
    if (!state.ok) return;
    formRef.current?.reset();
    setDraft((d) => ({ category: d.category, name: "", price: "", unit: "", description: "" }));
    setPhoto((p) => {
      if (p) URL.revokeObjectURL(p.url);
      return null;
    });
  }, [state]);

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPhotoError(undefined);
    if (!file) return;
    try {
      const blob = await shrink(file);
      setPhoto((p) => {
        if (p) URL.revokeObjectURL(p.url);
        return { blob, url: URL.createObjectURL(blob) };
      });
    } catch {
      setPhotoError("That file could not be read as an image.");
      e.target.value = "";
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.delete("photo");
    if (photo) fd.set("photo", new File([photo.blob], "dish.webp", { type: photo.blob.type }));
    startTransition(() => action(fd));
  }

  const set = (k: keyof typeof draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));
  const f = state.fields ?? {};
  const border = (err?: string) => (err ? "border-red-400" : "border-cocoa/15");
  const cat = categories.find((c) => c.slug === draft.category);
  const price = Number(draft.price.replace(/[,\s₦]/g, "")) || 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
      <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
        <fieldset disabled={disabled || pending} className="space-y-5 disabled:opacity-60">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Category" error={f.category}>
              <select name="category" value={draft.category} onChange={set("category")} className={`${input} ${border(f.category)}`}>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Dish name" error={f.name} hint="As it should appear on the card.">
              <input name="name" value={draft.name} onChange={set("name")} maxLength={40} placeholder="e.g. Chicken Wrap" className={`${input} ${border(f.name)}`} />
            </Field>
            <Field label="Price (₦)" error={f.price}>
              <input name="price" value={draft.price} onChange={set("price")} inputMode="numeric" placeholder="e.g. 3500" className={`${input} ${border(f.price)}`} />
            </Field>
            <Field label="Price unit (optional)" error={f.unit} hint='Shown under the price, e.g. "per piece".'>
              <input name="unit" value={draft.unit} onChange={set("unit")} maxLength={20} placeholder="per piece" className={`${input} ${border(f.unit)}`} />
            </Field>
          </div>

          <Field label="Short description" error={f.description} hint={`${draft.description.length}/160 characters`}>
            <textarea
              name="description"
              value={draft.description}
              onChange={set("description")}
              maxLength={160}
              rows={3}
              placeholder="What's in it, in one sentence."
              className={`${input} ${border(f.description)} resize-none`}
            />
          </Field>

          <Field
            label="Photo"
            error={photoError ?? f.photo}
            hint="A PNG with a transparent background looks best. Large photos are shrunk automatically."
          >
            <input
              name="photo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={onPhoto}
              className={`${input} ${border(photoError ?? f.photo)} cursor-pointer py-2.5 file:mr-3 file:rounded-full file:border-0 file:bg-saffron file:px-4 file:py-2 file:text-xs file:font-extrabold file:uppercase file:text-cocoa`}
            />
          </Field>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button className="rounded-full bg-saffron px-8 py-3.5 text-sm font-extrabold uppercase tracking-wide text-cocoa shadow-[0_3px_8px_rgba(240,166,58,0.35)] transition hover:bg-saffron-deep">
              {pending ? "Saving…" : "Add dish"}
            </button>
            <p role="status" aria-live="polite" className={`text-sm font-semibold ${state.ok ? "text-green-700" : "text-red-700"}`}>
              {state.ok ? state.message : state.error}
            </p>
          </div>
        </fieldset>
      </form>

      {/* Live preview */}
      <div>
        <p className="text-sm font-bold text-cocoa">Preview</p>
        <div className="mt-3 w-[260px] pt-4">
          <DishCard
            tone="saffron"
            kicker={cat?.kicker ?? ""}
            item={{
              slug: "preview",
              name: draft.name || "Dish name",
              price: price || 0,
              unit: draft.unit || undefined,
              description: draft.description || "Your short description shows here.",
              image: photo?.url ?? "",
            }}
          />
        </div>
      </div>
    </div>
  );
}
