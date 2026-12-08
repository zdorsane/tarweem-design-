import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Heart, Images } from "lucide-react";
import { MarketHeader } from "@/components/market/MarketHeader";
import { Avatar } from "@/components/market/inspiration/Avatar";
import { PostCard } from "@/components/market/inspiration/PostCard";
import { ShareButton } from "@/components/market/inspiration/ShareButton";
import { format, getDictionary, isLocale } from "@/lib/i18n";
import { getDesigner, likedSet, listPosts } from "@/lib/market/inspiration";
import { getSession } from "@/lib/market/session";

type Params = Promise<{ locale: string; id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isLocale(locale)) return {};
  const designer = await getDesigner(id);
  if (!designer) return {};
  return { title: `${designer.full_name} — ${getDictionary(locale).designer.portfolio}`, description: designer.headline ?? designer.bio?.slice(0, 160) ?? undefined };
}

export default async function DesignerPage({ params }: { params: Params }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const designer = await getDesigner(id);
  if (!designer) notFound();

  const { profile } = await getSession();
  const { posts, total } = await listPosts({ designerId: designer.id, sort: "newest", limit: 60 });
  const liked = await likedSet(posts.map((p) => p.id), profile?.id ?? null);
  const totalLikes = posts.reduce((s, p) => s + p.likes_count, 0);
  const since = new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : "fr-FR", { month: "long", year: "numeric" }).format(new Date(designer.created_at));

  return (
    <>
      <MarketHeader locale={locale} d={d} profile={profile} />
      <main id="main">
        <section className="relative isolate overflow-hidden border-b border-mist-200 bg-white">
          <div className="pointer-events-none absolute -top-40 end-[-10%] -z-10 size-[32rem] rounded-full bg-brand-300/25 blur-[120px]" aria-hidden />
          <div className="container-x flex flex-col items-start gap-6 py-10 md:flex-row md:items-center md:py-14">
            <Avatar name={designer.full_name} url={designer.avatar_url} size="xl" />
            <div className="min-w-0 flex-1">
              <p className="eyebrow text-coral-600">{d.designer.portfolio}</p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink-900 md:text-4xl">{designer.full_name}</h1>
              {designer.headline && <p className="mt-1 text-lg text-ink-700">{designer.headline}</p>}
              {designer.bio && <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-mist-600">{designer.bio}</p>}
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-mist-600">
                <li className="inline-flex items-center gap-1.5">
                  <Images className="size-4 text-brand-600" aria-hidden />
                  {format(d.designer.designs, { n: total })}
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Heart className="size-4 text-coral-500" aria-hidden />
                  {format(d.designer.totalLikes, { n: totalLikes })}
                </li>
                <li>{format(d.designer.memberSince, { date: since })}</li>
              </ul>
            </div>
            <ShareButton path={`/${locale}/designers/${designer.id}`} title={designer.full_name} labels={d.inspiration} />
          </div>
        </section>

        <section className="container-x py-10">
          {posts.length === 0 ? (
            <p className="rounded-3xl bg-white p-10 text-center text-mist-600 ring-1 ring-mist-200">{d.designer.noDesigns}</p>
          ) : (
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {posts.map((p, i) => (
                <PostCard key={p.id} post={p} locale={locale} d={d} liked={liked.has(p.id)} priority={i < 4} />
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
