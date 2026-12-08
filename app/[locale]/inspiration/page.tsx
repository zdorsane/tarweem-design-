import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Plus, Search, Sparkles } from "lucide-react";
import { MarketHeader } from "@/components/market/MarketHeader";
import { PostCard } from "@/components/market/inspiration/PostCard";
import { format, getDictionary, isLocale, type Locale } from "@/lib/i18n";
import { getCategories, likedSet, listPosts, PAGE_SIZE } from "@/lib/market/inspiration";
import { getSession } from "@/lib/market/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

type Search = { q?: string; c?: string; sort?: string; page?: string };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).inspiration;
  return { title: t.title, description: t.subtitle, alternates: { languages: { fr: "/fr/inspiration", ar: "/ar/inspiration" } } };
}

function href(locale: Locale, s: Search, patch: Partial<Search>) {
  const next = { ...s, ...patch };
  const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
  return `/${locale}/inspiration${qs ? `?${qs}` : ""}`;
}

export default async function InspirationPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Search> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const t = d.inspiration;
  const s = await searchParams;
  const sort = s.sort === "newest" ? "newest" : "popular";
  const page = Math.max(1, Math.min(20, Number(s.page) || 1));

  const { profile } = await getSession();
  const [categories, { posts, total }] = isSupabaseConfigured
    ? await Promise.all([getCategories(), listPosts({ q: s.q, category: s.c, sort, page })])
    : [[], { posts: [], total: 0 }];
  const liked = await likedSet(posts.map((p) => p.id), profile?.id ?? null);
  const filtered = Boolean(s.q || s.c);
  const canPublish = profile && (profile.role === "designer" || profile.role === "admin");

  return (
    <>
      <MarketHeader locale={locale} d={d} profile={profile} />
      <main id="main">
        {/* Header band */}
        <section className="relative isolate overflow-hidden border-b border-mist-200 bg-white">
          <div className="pointer-events-none absolute -top-32 end-[-8%] -z-10 size-[30rem] rounded-full bg-brand-300/25 blur-[110px]" aria-hidden />
          <div className="pointer-events-none absolute bottom-[-40%] start-[-6%] -z-10 size-[26rem] rounded-full bg-coral-300/20 blur-[110px]" aria-hidden />
          <div className="container-x py-10 md:py-14">
            <p className="eyebrow flex items-center gap-2 text-coral-600">
              <Sparkles className="size-4" aria-hidden />
              {t.title}
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-ink-900 md:text-5xl">{t.subtitle}</h1>

            <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <form action={`/${locale}/inspiration`} method="get" role="search" className="flex w-full max-w-xl items-center gap-2 rounded-full bg-white p-1.5 ring-1 ring-mist-200 focus-within:ring-2 focus-within:ring-brand-500">
                {s.c && <input type="hidden" name="c" value={s.c} />}
                {sort === "newest" && <input type="hidden" name="sort" value="newest" />}
                <Search className="ms-3 size-4.5 shrink-0 text-mist-500" aria-hidden />
                <label htmlFor="q" className="sr-only">{t.search}</label>
                <input id="q" name="q" type="search" defaultValue={s.q} placeholder={t.searchPlaceholder} className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink-900 placeholder:text-mist-400 focus:outline-none" />
                <button type="submit" className="h-10 shrink-0 rounded-full bg-ink-900 px-5 text-sm font-bold text-white hover:bg-coral-500 hover:text-ink-950">
                  {t.search}
                </button>
              </form>
              <a
                href={canPublish ? `/${locale}/dashboard/portfolio/new` : `/${locale}/signup`}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-coral-500 px-6 text-sm font-bold text-ink-950 shadow-[0_12px_30px_-12px_rgb(255_107_87/0.8)] transition-all hover:-translate-y-0.5 hover:bg-sun-400"
              >
                <Plus className="size-4" aria-hidden />
                {canPublish ? t.publishCta : t.joinCta}
              </a>
            </div>
          </div>
        </section>

        {/* Filters */}
        <div className="sticky top-16 z-30 border-b border-mist-200 bg-mist-50/90 backdrop-blur">
          <div className="container-x flex items-center gap-3 overflow-x-auto py-3">
            <nav aria-label={t.category} className="flex shrink-0 gap-2">
              {[{ slug: "", label: t.all }, ...categories.map((c) => ({ slug: c.slug, label: locale === "ar" ? c.name_ar : c.name_fr }))].map((c) => {
                const active = (s.c ?? "") === c.slug;
                return (
                  <a
                    key={c.slug || "all"}
                    href={href(locale, s, { c: c.slug || undefined, page: undefined })}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                      active ? "bg-ink-900 text-white" : "bg-white text-ink-700 ring-1 ring-inset ring-mist-200 hover:ring-ink-900",
                    )}
                  >
                    {c.label}
                  </a>
                );
              })}
            </nav>
            <div className="ms-auto flex shrink-0 rounded-full bg-white p-1 ring-1 ring-mist-200">
              {(["popular", "newest"] as const).map((k) => (
                <a
                  key={k}
                  href={href(locale, s, { sort: k === "newest" ? "newest" : undefined, page: undefined })}
                  aria-current={sort === k ? "true" : undefined}
                  className={cn("rounded-full px-3.5 py-1.5 text-xs font-bold", sort === k ? "bg-brand-500 text-ink-950" : "text-ink-700 hover:text-ink-900")}
                >
                  {k === "popular" ? t.sortPopular : t.sortNewest}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Grid */}
        <section className="container-x py-8 md:py-10" aria-live="polite">
          {total > 0 && <p className="mb-5 text-sm text-mist-600">{format(t.results, { n: total })}</p>}
          {posts.length === 0 ? (
            <div className="mx-auto max-w-md rounded-3xl bg-white p-10 text-center ring-1 ring-mist-200">
              <Sparkles className="mx-auto size-8 text-coral-500" aria-hidden />
              <h2 className="mt-4 font-display text-xl font-bold text-ink-900">{filtered ? t.noResults : t.emptyTitle}</h2>
              {!filtered && <p className="mt-2 text-sm text-mist-600">{t.emptyText}</p>}
              <a href={canPublish ? `/${locale}/dashboard/portfolio/new` : `/${locale}/signup`} className="mt-6 inline-flex h-11 items-center rounded-full bg-ink-900 px-5 text-sm font-bold text-white hover:bg-coral-500 hover:text-ink-950">
                {canPublish ? t.publishCta : t.joinCta}
              </a>
            </div>
          ) : (
            <>
              <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {posts.map((p, i) => (
                  <PostCard key={p.id} post={p} locale={locale} d={d} liked={liked.has(p.id)} priority={i < 4} />
                ))}
              </div>
              {posts.length < total && posts.length >= PAGE_SIZE * page && (
                <div className="mt-10 text-center">
                  <a href={href(locale, s, { page: String(page + 1) })} className="inline-flex h-12 items-center rounded-full bg-white px-7 text-sm font-bold text-ink-900 ring-1 ring-mist-200 hover:ring-ink-900">
                    {t.loadMore}
                  </a>
                </div>
              )}
            </>
          )}
        </section>

        {!canPublish && (
          <section className="container-x pb-14">
            <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-ink-900 p-8 text-white sm:flex-row sm:items-center">
              <p className="font-display text-xl font-bold">{t.shareCta}</p>
              <a href={`/${locale}/signup`} className="inline-flex h-11 shrink-0 items-center rounded-full bg-coral-500 px-5 text-sm font-bold text-ink-950 hover:bg-sun-400">
                {t.joinCta}
              </a>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
