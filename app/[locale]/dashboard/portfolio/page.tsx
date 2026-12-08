import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ExternalLink, Heart, Plus } from "lucide-react";
import { PortfolioItemActions } from "@/components/market/inspiration/PortfolioItemActions";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, isLocale } from "@/lib/i18n";
import { imageUrl } from "@/lib/market/inspiration";
import { requireProfile } from "@/lib/market/session";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).portfolio.title } : {};
}

type Row = { id: string; title: string; cover_path: string; status: string; likes_count: number; views: number; moderation_note: string | null; created_at: string };

export default async function MyPortfolioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const t = d.portfolio;
  const profile = await requireProfile(locale);
  if (profile.role === "client") redirect(`/${locale}/dashboard`);

  const supabase = await createClient();
  const { data } = await supabase
    .from("design_posts")
    .select("id, title, cover_path, status, likes_count, views, moderation_note, created_at")
    .eq("designer_id", profile.id)
    .order("created_at", { ascending: false });
  const posts = (data ?? []) as Row[];
  const statusLabel = { published: t.published, hidden: t.hidden, removed: t.removed } as Record<string, string>;

  return (
    <div>
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900">{t.title}</h1>
          <p className="mt-2 max-w-xl text-mist-600">{t.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/${locale}/designers/${profile.id}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink-800 ring-1 ring-mist-200 hover:ring-ink-900">
            <ExternalLink className="size-4" aria-hidden />
            {t.viewPublic}
          </a>
          <a href={`/${locale}/dashboard/portfolio/new`} className="inline-flex h-11 items-center gap-2 rounded-full bg-ink-900 px-5 text-sm font-bold text-white hover:bg-coral-500 hover:text-ink-950">
            <Plus className="size-4" aria-hidden />
            {t.new}
          </a>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-10 text-center ring-1 ring-mist-200">
          <h2 className="font-display text-xl font-bold text-ink-900">{t.emptyTitle}</h2>
          <p className="mt-2 text-sm text-mist-600">{t.emptyText}</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((p) => (
            <li key={p.id} className="overflow-hidden rounded-3xl bg-white ring-1 ring-mist-200">
              <a href={`/${locale}/inspiration/${p.id}`} className="relative block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl(p.cover_path)} alt={p.title} loading="lazy" className={cn("aspect-[4/3] w-full object-cover", p.status !== "published" && "opacity-50 grayscale")} />
                <span
                  className={cn(
                    "absolute start-3 top-3 rounded-full px-2.5 py-1 text-[0.7rem] font-bold",
                    p.status === "published" ? "bg-brand-500 text-ink-950" : p.status === "hidden" ? "bg-sun-300 text-ink-900" : "bg-red-600 text-white",
                  )}
                >
                  {statusLabel[p.status]}
                </span>
              </a>
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-bold text-ink-900">{p.title}</h2>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-coral-600">
                    <Heart className="size-3.5 fill-current" aria-hidden />
                    {p.likes_count}
                  </span>
                </div>
                {p.moderation_note && <p className="rounded-xl bg-sun-200/60 px-3 py-2 text-xs text-ink-800">{p.moderation_note}</p>}
                <PortfolioItemActions postId={p.id} status={p.status} locale={locale} t={t} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
