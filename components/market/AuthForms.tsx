"use client";

import { MailCheck, Palette, ShoppingBag } from "lucide-react";
import { useActionState } from "react";
import { signIn, signUp } from "@/lib/actions/auth";
import { format, type Dictionary, type Locale } from "@/lib/i18n";
import type { FormState } from "@/lib/market/types";
import { cn } from "@/lib/utils";
import { Field, FormMessage, inputClass, SubmitButton } from "./forms";

export function LoginForm({ locale, t, next }: { locale: Locale; t: Dictionary["auth"]; next?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signIn.bind(null, locale), {});
  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label={t.email} htmlFor="email">
        <input id="email" name="email" type="email" autoComplete="email" dir="ltr" required defaultValue={state.fields?.email} className={inputClass} />
      </Field>
      <Field label={t.password} htmlFor="password">
        <input id="password" name="password" type="password" autoComplete="current-password" dir="ltr" required className={inputClass} />
      </Field>
      <FormMessage error={state.error} />
      <SubmitButton pendingLabel={t.submitLogin + "…"} className="w-full">
        {t.submitLogin}
      </SubmitButton>
    </form>
  );
}

export function SignupForm({ locale, t }: { locale: Locale; t: Dictionary["auth"] }) {
  const [state, action] = useActionState<FormState, FormData>(signUp.bind(null, locale), {});

  if (state.checkEmail) {
    return (
      <div role="status" className="py-6 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-brand-700">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <h2 className="mt-6 font-display text-2xl font-bold text-ink-900">{t.checkEmailTitle}</h2>
        <p className="mt-3 text-mist-600">{format(t.checkEmailText, { email: state.checkEmail })}</p>
      </div>
    );
  }

  const role = state.fields?.role ?? "client";
  return (
    <form action={action} className="space-y-5" noValidate>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink-800">{t.iAm}</legend>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: "client", label: t.roleClient, hint: t.roleClientHint, Icon: ShoppingBag },
            { value: "designer", label: t.roleDesigner, hint: t.roleDesignerHint, Icon: Palette },
          ].map(({ value, label, hint, Icon }) => (
            <label key={value} className="group relative cursor-pointer">
              <input type="radio" name="role" value={value} defaultChecked={role === value} className="peer sr-only" />
              <span
                className={cn(
                  "flex h-full flex-col gap-2 rounded-2xl bg-white p-4 ring-1 ring-inset ring-mist-200 transition-all",
                  "peer-checked:ring-2 peer-checked:ring-brand-500 peer-checked:bg-brand-50 peer-focus-visible:ring-2 peer-focus-visible:ring-ink-900",
                )}
              >
                <Icon className="size-5 text-brand-700" aria-hidden />
                <span className="font-bold text-ink-900">{label}</span>
                <span className="text-xs leading-snug text-mist-600">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label={t.fullName} htmlFor="full_name">
        <input id="full_name" name="full_name" autoComplete="name" required minLength={2} maxLength={120} defaultValue={state.fields?.full_name} className={inputClass} />
      </Field>
      <Field label={t.email} htmlFor="email">
        <input id="email" name="email" type="email" autoComplete="email" dir="ltr" required defaultValue={state.fields?.email} className={inputClass} />
      </Field>
      <Field label={t.password} htmlFor="password" hint={t.passwordHint}>
        <input id="password" name="password" type="password" autoComplete="new-password" dir="ltr" required minLength={8} className={inputClass} />
      </Field>
      <FormMessage error={state.error} />
      <SubmitButton pendingLabel={t.submitSignup + "…"} className="w-full">
        {t.submitSignup}
      </SubmitButton>
    </form>
  );
}
