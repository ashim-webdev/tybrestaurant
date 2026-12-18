"use client";
import { useActionState } from "react";
import { signup, type AuthState } from "@/app/(auth)/actions";
import { AuthField, inputClass, submitClass } from "./AuthShell";
import PasswordInput from "./PasswordInput";

export default function SignupForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signup, {});
  const f = state.fields ?? {};
  const v = state.values ?? {};
  const border = (err?: string) => (err ? "border-red-300" : "border-cocoa/15");
  return (
    <form action={action} className="mt-5 space-y-3.5" key={JSON.stringify(v)}>
      <AuthField label="Full name" error={f.name}>
        <input name="name" required autoComplete="name" defaultValue={v.name} className={`${inputClass} ${border(f.name)}`} />
      </AuthField>
      <AuthField label="Email" error={f.email}>
        <input name="email" type="email" required autoComplete="email" defaultValue={v.email} className={`${inputClass} ${border(f.email)}`} />
      </AuthField>
      <AuthField label="Phone number" error={f.phone} hint="We call this number to confirm your orders.">
        <input name="phone" type="tel" autoComplete="tel" inputMode="tel" required defaultValue={v.phone} placeholder="0801 234 5678" className={`${inputClass} ${border(f.phone)}`} />
      </AuthField>
      <AuthField label="Password" error={f.password} hint="At least 8 characters.">
        <PasswordInput name="password" required minLength={8} autoComplete="new-password" className={`${inputClass} ${border(f.password)}`} />
      </AuthField>
      {state.error && !Object.keys(f).length && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {state.error}
        </p>
      )}
      <button disabled={pending} className={`${submitClass} mt-2`}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
