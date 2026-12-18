"use client";
import { useActionState } from "react";
import { login, type AuthState } from "@/app/(auth)/actions";
import { AuthField, inputClass, submitClass } from "./AuthShell";
import PasswordInput from "./PasswordInput";

export default function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, {});
  const border = state.error ? "border-red-300" : "border-cocoa/15";
  return (
    <form action={action} className="mt-7 space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <AuthField label="Email">
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.values?.email}
          key={state.values?.email}
          className={`${inputClass} ${border}`}
        />
      </AuthField>
      <AuthField label="Password">
        <PasswordInput name="password" required autoComplete="current-password" className={`${inputClass} ${border}`} />
      </AuthField>
      {state.error && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {state.error}
        </p>
      )}
      <button disabled={pending} className={`${submitClass} mt-2`}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
