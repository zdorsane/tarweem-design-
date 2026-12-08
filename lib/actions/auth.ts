"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import type { FormState } from "@/lib/market/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function str(form: FormData, key: string) {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
}

/** Only allow redirects to our own dashboard pages. */
function safeNext(locale: Locale, next: string) {
  const allowed = [`/${locale}/dashboard`, `/${locale}/inspiration`, `/${locale}/designers/`];
  return allowed.some((p) => next.startsWith(p)) && !next.includes("//") ? next : `/${locale}/dashboard`;
}

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

export async function signIn(localeRaw: string, _prev: FormState, form: FormData): Promise<FormState> {
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "fr";
  const t = getDictionary(locale).auth;
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!EMAIL_RE.test(email)) return { error: t.invalidEmail, fields: { email } };
  if (!password) return { error: t.invalidCredentials, fields: { email } };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const msg =
      error.code === "email_not_confirmed" ? t.emailNotConfirmed : error.status === 429 ? t.rateLimited : t.invalidCredentials;
    return { error: msg, fields: { email } };
  }
  redirect(safeNext(locale, str(form, "next")));
}

export async function signUp(localeRaw: string, _prev: FormState, form: FormData): Promise<FormState> {
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "fr";
  const t = getDictionary(locale).auth;
  const fullName = str(form, "full_name");
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const role = str(form, "role") === "designer" ? "designer" : "client";
  const fields = { full_name: fullName, email, role };

  if (fullName.length < 2 || fullName.length > 120) return { error: t.nameRequired, fields };
  if (!EMAIL_RE.test(email)) return { error: t.invalidEmail, fields };
  if (password.length < 8) return { error: t.weakPassword, fields };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role, locale },
      emailRedirectTo: `${await origin()}/${locale}/auth/confirm`,
    },
  });
  if (error) {
    const msg =
      error.code === "user_already_exists" ? t.emailTaken
      : error.code === "weak_password" ? t.weakPassword
      : error.status === 429 ? t.rateLimited
      : getDictionary(locale).common.error;
    return { error: msg, fields };
  }
  // With email confirmation disabled, Supabase returns a session straight away.
  if (data.session) redirect(`/${locale}/dashboard`);
  // Supabase hides existing accounts behind an identity-less user object.
  if (data.user && data.user.identities?.length === 0) return { error: t.emailTaken, fields };
  return { ok: true, checkEmail: email };
}

export async function signOut(localeRaw: string) {
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "fr";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${locale}/login`);
}
