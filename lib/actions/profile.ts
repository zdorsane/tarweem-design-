"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import type { FormState } from "@/lib/market/types";

function str(form: FormData, key: string, max: number) {
  const v = form.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function updateProfile(localeRaw: string, _prev: FormState, form: FormData): Promise<FormState> {
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "fr";
  const d = getDictionary(locale);
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: d.common.error };

  const fullName = str(form, "full_name", 120);
  if (fullName.length < 2) return { error: d.auth.nameRequired };
  const uiLocale = str(form, "locale", 2) === "ar" ? "ar" : "fr";

  // RLS limits both updates to the signed-in user's own rows.
  const { error: e1 } = await supabase
    .from("profiles")
    .update({ full_name: fullName, headline: str(form, "headline", 160) || null, bio: str(form, "bio", 2000) || null, locale: uiLocale })
    .eq("id", auth.user.id);
  const { error: e2 } = await supabase
    .from("profile_private")
    .update({ phone: str(form, "phone", 30) || null, payout_details: str(form, "payout_details", 500) || null })
    .eq("id", auth.user.id);
  if (e1 || e2) return { error: d.common.error };

  revalidatePath(`/${locale}/dashboard`, "layout");
  return { ok: true };
}
