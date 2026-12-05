import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileForm } from "@/components/market/ProfileForm";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, isLocale } from "@/lib/i18n";
import { requireProfile } from "@/lib/market/session";
import type { ProfilePrivate } from "@/lib/market/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).profile.title } : {};
}

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const profile = await requireProfile(locale);
  const supabase = await createClient();
  const { data: priv } = await supabase.from("profile_private").select("*").eq("id", profile.id).maybeSingle<ProfilePrivate>();
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900">{d.profile.title}</h1>
      <p className="mt-2 text-mist-600">{d.profile.subtitle}</p>
      <div className="mt-8">
        <ProfileForm locale={locale} d={d} profile={profile} priv={priv ?? null} />
      </div>
    </div>
  );
}
