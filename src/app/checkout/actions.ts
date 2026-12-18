"use server";
/** CHECKOUT ACTION — validates the form with Zod, prices and saves the order. */
import { getCurrentUser } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";
import { createOrder, OrderError } from "@/lib/orders";
import { checkoutSchema, fieldErrors, formFields } from "@/lib/validation";

export type CheckoutState = {
  ok?: boolean;
  token?: string;
  error?: string;
  fields?: Partial<Record<"fulfilment" | "payment" | "name" | "phone" | "email" | "address" | "landmark" | "notes" | "items", string>>;
};

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  // Hidden field people never see; bots tend to fill it in.
  if (String(form.get("company") ?? "") !== "") return { error: "Something went wrong. Please try again." };
  if (!hasDatabase()) return { error: "Ordering is not available right now. Please call us instead." };

  const parsed = checkoutSchema.safeParse(
    formFields(form, ["fulfilment", "payment", "name", "phone", "email", "address", "landmark", "notes", "items"] as const),
  );
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error);
    return { error: fields.items ?? "Please check the highlighted details.", fields };
  }
  const v = parsed.data;
  const user = await getCurrentUser();

  try {
    const order = await createOrder({
      fulfilment: v.fulfilment,
      payment: v.payment,
      customer: { name: v.name, phone: v.phone, email: v.email },
      address: v.address,
      landmark: v.landmark,
      notes: v.notes,
      items: v.items,
      userId: user?.id,
    });
    return { ok: true, token: order.token };
  } catch (err) {
    if (err instanceof OrderError) return { error: err.message, fields: { items: err.message } };
    console.error("[checkout] placeOrder failed:", err);
    return { error: "We couldn't place your order. Please try again." };
  }
}
