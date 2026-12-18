"use server";
/**
 * Account actions: sign up, log in, log out.
 * After logging in, the account's role decides where it goes (see homeFor).
 */
import { redirect } from "next/navigation";
import { AuthError, authenticate, createAccount, endSession, homeFor, startSession } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";
import { fieldErrors, formFields, loginSchema, signupSchema } from "@/lib/validation";

export type AuthState = {
  error?: string;
  fields?: Partial<Record<"name" | "email" | "phone" | "password", string>>;
  values?: { name?: string; email?: string; phone?: string };
};

/** Only allow redirects to paths on this site ("/admin"), never "//evil.com". */
function safeNext(raw: FormDataEntryValue | null) {
  const next = String(raw ?? "");
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "";
}

export async function login(_prev: AuthState, form: FormData): Promise<AuthState> {
  const raw = formFields(form, ["email", "password"] as const);
  const values = { email: String(raw.email) };
  if (!hasDatabase()) return { error: "Accounts are not available right now.", values };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { error: "Enter your email and password.", values };

  let user;
  try {
    user = await authenticate(parsed.data.email, parsed.data.password);
  } catch (err) {
    console.error("[auth] login failed:", err);
    return { error: "We couldn't log you in just now. Please try again.", values };
  }
  if (!user) {
    await new Promise((r) => setTimeout(r, 500)); // slow down guessing
    return { error: "That email and password don't match an account.", values };
  }

  await startSession(user.id);
  const next = safeNext(form.get("next"));
  // Customers can't be sent into the admin area, whatever ?next says.
  redirect(next && !(next.startsWith("/admin") && user.role !== "admin") ? next : homeFor(user.role));
}

export async function signup(_prev: AuthState, form: FormData): Promise<AuthState> {
  const raw = formFields(form, ["name", "email", "phone", "password"] as const);
  const values = { name: String(raw.name), email: String(raw.email), phone: String(raw.phone) };
  if (!hasDatabase()) return { error: "Accounts are not available right now.", values };

  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fields: fieldErrors(parsed.error), values };

  let user;
  try {
    user = await createAccount(parsed.data);
  } catch (err) {
    if (err instanceof AuthError) return { error: err.message, fields: { email: err.message }, values };
    console.error("[auth] signup failed:", err);
    return { error: "We couldn't create your account just now. Please try again.", values };
  }

  await startSession(user.id);
  redirect(homeFor(user.role));
}

export async function logout() {
  await endSession();
  redirect("/");
}
