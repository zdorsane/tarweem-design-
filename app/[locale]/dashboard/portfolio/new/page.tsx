import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DesignUploader } from "@/components/market/inspiration/DesignUploader";
import { getDictionary, isLocale } from "@/lib/i18n";
import { getCategories } from "@/lib/market/inspiration";
import { requireProfile } from "@/lib/market/session";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).portfolio.newTitle } : {};
}

export default async function NewDesignPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const profile = await requireProfile(locale);
  if (profile.role === "client") redirect(`/${locale}/dashboard`);
  const categories = await getCategories();

  return (
    <div className="max-w-3xl">
      <a href={`/${locale}/dashboard/portfolio`} className="inline-flex items-center gap-2 text-sm font-semibold text-mist-600 hover:text-ink-900">
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
        {d.portfolio.title}
      </a>
      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink-900">{d.portfolio.newTitle}</h1>
      <div className="mt-8">
        <DesignUploader locale={locale} d={d} userId={profile.id} categories={categories} />
      </div>
    </div>
  );
}
