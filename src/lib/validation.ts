/**
 * VALIDATION — Zod schemas for every form the server accepts.
 *
 *   signupSchema  name, email, phone, password
 *   loginSchema   email, password
 *   categorySchema   title, optional card label, optional note
 *   dishSchema    category, name, price, optional unit, description, photo
 *   checkoutSchema   delivery/pickup, contact, address, notes, payment, cart
 *
 * The server actions run these on the raw form data. The schemas also tidy
 * the values (trim spaces, lower-case emails, turn "₦3,500" into 3500), so
 * whatever passes is ready to save.
 */
import { z } from "zod";

/** Trims and collapses runs of spaces: "  Chicken   Wrap " → "Chicken Wrap". */
const tidy = (s: string) => s.trim().replace(/\s+/g, " ");
/** An optional text field: an empty string becomes undefined. */
const optional = (s: string) => s || undefined;

/**
 * A phone number we can call: digits with optional +, spaces or dashes, and
 * 7–15 actual digits ("0803 123 4567", "+234 803 123 4567").
 */
const phoneSchema = z
  .string()
  .trim()
  .min(1, { error: "Enter your phone number." })
  .refine((v) => /^\+?[\d\s-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g, "")), {
    error: "Enter a valid phone number, e.g. 0803 123 4567.",
  });

/* ---------- accounts ---------- */

export const signupSchema = z.object({
  name: z
    .string()
    .transform(tidy)
    .pipe(z.string().min(2, { error: "Enter your name." }).max(60, { error: "Keep your name under 60 characters." })),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Enter a valid email address." }).max(120, { error: "That email is too long." })),
  phone: phoneSchema,
  password: z
    .string()
    .min(8, { error: "Use at least 8 characters." })
    .max(200, { error: "That password is too long." }),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, { error: "Enter your email." }).max(120),
  password: z.string().min(1, { error: "Enter your password." }).max(200),
});

/* ---------- dishes ---------- */

export const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
export const PHOTO_TYPES = ["image/webp", "image/png", "image/jpeg"];

export const categorySchema = z.object({
  title: z
    .string()
    .transform(tidy)
    .pipe(z.string().min(2, { error: "Use 2 to 30 characters." }).max(30, { error: "Use 2 to 30 characters." }))
    .refine((v) => /[a-z0-9]/i.test(v), { error: "Use letters or numbers in the name." }),
  kicker: z.string().transform(tidy).pipe(z.string().max(20, { error: "Keep it under 20 characters." })).transform(optional),
  note: z.string().transform(tidy).pipe(z.string().max(80, { error: "Keep it under 80 characters." })).transform(optional),
});

const priceError = "Enter the price in naira, numbers only.";

export const dishSchema = z.object({
  // Checked against the live category list (flyer + added) in the action.
  category: z.string().trim().min(1, { error: "Pick a category." }).max(60),
  name: z
    .string()
    .transform(tidy)
    .pipe(z.string().min(2, { error: "Use 2 to 40 characters." }).max(40, { error: "Use 2 to 40 characters." })),
  price: z
    .string()
    .transform((v) => v.replace(/[,\s₦]/g, ""))
    .pipe(z.string().regex(/^\d+$/, { error: priceError }))
    .transform(Number)
    .pipe(z.number().int().min(1, { error: priceError }).max(10_000_000, { error: "That price is too high." })),
  unit: z.string().trim().max(20, { error: "Keep it under 20 characters." }).transform(optional),
  description: z
    .string()
    .transform(tidy)
    .pipe(z.string().min(5, { error: "Use 5 to 160 characters." }).max(160, { error: "Use 5 to 160 characters." })),
  photo: z
    .instanceof(File, { error: "Add a photo of the dish." })
    .refine((f) => f.size > 0, { error: "Add a photo of the dish." })
    .refine((f) => PHOTO_TYPES.includes(f.type), { error: "Use a JPG, PNG or WebP image." })
    .refine((f) => f.size <= MAX_PHOTO_BYTES, { error: "That photo is too large (3 MB max)." }),
});

/* ---------- helpers ---------- */

/** Reads the named fields from FormData: text as strings ("" if missing), files as File. */
export function formFields<K extends string>(form: FormData, keys: readonly K[]) {
  return Object.fromEntries(
    keys.map((k) => {
      const v = form.get(k);
      return [k, v instanceof File ? v : String(v ?? "")];
    }),
  ) as Record<K, string | File>;
}

/** The first error message for each field, for showing under the inputs. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

/* ---------- checkout ---------- */


export const checkoutSchema = z
  .object({
    fulfilment: z.enum(["delivery", "pickup"], { error: "Choose delivery or pickup." }),
    payment: z.enum(["cash", "transfer"], { error: "Choose how you'll pay." }),
    name: z.string().transform(tidy).pipe(z.string().min(2, { error: "Enter your name." }).max(60)),
    phone: phoneSchema,
    email: z
      .string()
      .trim()
      .toLowerCase()
      .refine((v) => v === "" || z.email().safeParse(v).success, { error: "Enter a valid email, or leave it empty." })
      .transform(optional),
    address: z.string().transform(tidy).pipe(z.string().max(200, { error: "Keep the address under 200 characters." })),
    landmark: z.string().transform(tidy).pipe(z.string().max(100, { error: "Keep it under 100 characters." })).transform(optional),
    notes: z.string().trim().max(300, { error: "Keep notes under 300 characters." }).transform(optional),
    items: z
      .string()
      .transform((v, ctx) => {
        try {
          return JSON.parse(v);
        } catch {
          ctx.addIssue({ code: "custom", message: "Your cart could not be read." });
          return z.NEVER;
        }
      })
      .pipe(
        z
          .array(z.object({ key: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/), qty: z.number({ error: "Your cart could not be read." }).int().min(1).max(50, { error: "Up to 50 of one dish, please." }) }), {
            error: "Your cart could not be read.",
          })
          .min(1, { error: "Your cart is empty." })
          .max(40, { error: "That's a lot of dishes. Please call us for large orders." }),
      ),
  })
  .superRefine((v, ctx) => {
    if (v.fulfilment === "delivery" && v.address.length < 8) {
      ctx.addIssue({ code: "custom", path: ["address"], message: "Enter the delivery address: street, area and house number." });
    }
  });
