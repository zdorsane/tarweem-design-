import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Locale } from "@/lib/i18n";
import type { Profile } from "./types";

/** Current user + profile for this request (deduplicated across components). */
export const getSession = cache(async () => {
  if (!isSupabaseConfigured) return { user: null, profile: null };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { user: null, profile: null };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single<Profile>();
  return { user: data.user, profile: profile ?? null };
});

/** For protected pages: returns the profile or redirects to login. */
export async function requireProfile(locale: Locale) {
  const { profile } = await getSession();
  if (!profile) redirect(`/${locale}/login`);
  return profile;
}
