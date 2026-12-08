import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { MarketHeader } from "@/components/market/MarketHeader";
import { Avatar } from "@/components/market/inspiration/Avatar";
import { LikeButton } from "@/components/market/inspiration/LikeButton";
import { PostCard } from "@/components/market/inspiration/PostCard";
import { ReportButton } from "@/components/market/inspiration/ReportButton";
import { ShareButton } from "@/components/market/inspiration/ShareButton";
import { ViewTracker } from "@/components/market/inspiration/ViewTracker";
import { format, getDictionary, isLocale } from "@/lib/i18n";
import { getPost, imageUrl, likedSet, listPosts } from "@/lib/market/inspiration";
import { getSession } from "@/lib/market/session";

type Params = Promise<{ locale: string; id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isLocale(locale)) return {};
  const post = await getPost(id);
  if (!post || post.status !== "published") return {};
  const description = post.description?.slice(0, 160) ?? `${post.title} — ${post.designer?.full_name ?? ""}`;
  return {
    title: post.title,
    description,
    openGraph: { title: post.title, description, images: [{ url: imageUrl(post.cover_path) }] },
    twitter: { card: "summary_large_image", title: post.title, description, images: [imageUrl(post.cover_path)] },
  };
}

export default async function PostPage({ params }: { params: Params }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const t = d.inspiration;
  const post = await getPost(id);
  if (!post) notFound(); // RLS hides unpublished posts from everyone except the owner and admins

  const { profile } = await getSession();
  const [liked, more] = await Promise.all([
    likedSet([post.id], profile?.id ?? null),
    listPosts({ designerId: post.designer_id, excludeId: post.id, limit: 4 }),
  ]);
  const moreLiked = await likedSet(more.posts.map((p) => p.id), profile?.id ?? null);
  const category = post.category ? (locale === "ar" ? post.category.name_ar : post.category.name_fr) : null;
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : "fr-FR", { dateStyle: "long" }).format(new Date(post.created_at));
  const images = post.images.length ? post.images : [{ id: "cover", path: post.cover_path, sort: 0 }];

  return (
    <>
      <MarketHeader locale={locale} d={d} profile={profile} />
      {post.status === "published" && <ViewTracker postId={post.id} />}
      <main id="main" className="container-x py-8 md:py-10">
        <a href={`/${locale}/inspiration`} className="inline-flex items-center gap-2 text-sm font-semibold text-mist-600 hover:text-ink-900">
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
          {t.backToGallery}
        </a>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {images.map((img, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={img.id}
                src={imageUrl(img.path)}
                alt={i === 0 ? post.title : `${post.title} — ${i + 1}`}
                loading={i === 0 ? "eager" : "lazy"}
                className="w-full rounded-3xl bg-mist-100 object-contain ring-1 ring-mist-200"
              />
            ))}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl bg-white p-6 ring-1 ring-mist-200">
              {post.status !== "published" && (
                <p className="mb-4 rounded-xl bg-sun-200/60 px-3 py-2 text-xs font-semibold text-ink-800">
                  {post.status === "removed" ? d.portfolio.removed : d.portfolio.hidden}
                  {post.moderation_note ? ` — ${post.moderation_note}` : ""}
                </p>
              )}
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900">{post.title}</h1>
              {post.designer && (
                <a href={`/${locale}/designers/${post.designer.id}`} className="mt-4 flex items-center gap-3 rounded-2xl p-2 -mx-2 hover:bg-mist-50">
                  <Avatar name={post.designer.full_name} url={post.designer.avatar_url} />
                  <span>
                    <span className="block text-xs text-mist-500">{t.by}</span>
                    <span className="block font-bold text-ink-900">{post.designer.full_name}</span>
                  </span>
                </a>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <LikeButton postId={post.id} initialLiked={liked.has(post.id)} initialCount={post.likes_count} locale={locale} labels={t} />
                <ShareButton path={`/${locale}/inspiration/${post.id}`} title={post.title} image={imageUrl(post.cover_path)} labels={t} />
              </div>
              <p className="mt-4 flex items-center gap-3 text-xs text-mist-500">
                <span className="inline-flex items-center gap-1">
                  <Eye className="size-3.5" aria-hidden />
                  {format(t.views, { n: post.views })}
                </span>
                <span>{format(t.publishedOn, { date })}</span>
              </p>
            </div>

            {(post.description || category || post.tags.length > 0) && (
              <div className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-mist-200">
                {post.description && <p className="whitespace-pre-line leading-relaxed text-ink-800">{post.description}</p>}
                {category && (
                  <p className="text-sm">
                    <span className="text-mist-500">{t.category} : </span>
                    <a href={`/${locale}/inspiration?c=${post.category!.slug}`} className="font-semibold text-brand-700 hover:underline">
                      {category}
                    </a>
                  </p>
                )}
                {post.tags.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label={t.tags}>
                    {post.tags.map((tag) => (
                      <li key={tag}>
                        <a href={`/${locale}/inspiration?q=${encodeURIComponent(tag)}`} className="rounded-full bg-mist-100 px-3 py-1 text-xs font-semibold text-ink-700 hover:bg-ink-900 hover:text-white">
                          #{tag}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {profile?.id !== post.designer_id && <ReportButton postId={post.id} locale={locale} t={t} />}
          </aside>
        </div>

        {more.posts.length > 0 && post.designer && (
          <section className="mt-16">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold text-ink-900">{format(t.moreFrom, { name: post.designer.full_name })}</h2>
              <a href={`/${locale}/designers/${post.designer.id}`} className="text-sm font-semibold text-brand-700 hover:underline">
                {t.viewPortfolio}
              </a>
            </div>
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {more.posts.map((p) => (
                <PostCard key={p.id} post={p} locale={locale} d={d} liked={moreLiked.has(p.id)} />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
