import { Eye } from "lucide-react";
import { format, type Dictionary, type Locale } from "@/lib/i18n";
import { imageUrl, type PostCard as Post } from "@/lib/market/inspiration";
import { Avatar } from "./Avatar";
import { LikeButton } from "./LikeButton";

export function PostCard({ post, locale, d, liked, priority }: { post: Post; locale: Locale; d: Dictionary; liked: boolean; priority?: boolean }) {
  const t = d.inspiration;
  const category = post.category ? (locale === "ar" ? post.category.name_ar : post.category.name_fr) : null;
  return (
    <article className="group">
      <a href={`/${locale}/inspiration/${post.id}`} className="relative block overflow-hidden rounded-2xl bg-mist-100 ring-1 ring-inset ring-ink-900/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl(post.cover_path)}
          alt={post.title}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink-950/75 via-ink-950/0 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <h3 className="font-display text-base font-bold text-white">{post.title}</h3>
          {category && <p className="text-xs text-white/75">{category}</p>}
        </div>
      </a>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        {post.designer && (
          <a href={`/${locale}/designers/${post.designer.id}`} className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ink-800 hover:text-brand-700">
            <Avatar name={post.designer.full_name} url={post.designer.avatar_url} size="sm" />
            <span className="truncate">{post.designer.full_name}</span>
          </a>
        )}
        <div className="flex shrink-0 items-center">
          <span className="inline-flex items-center gap-1 px-1.5 text-xs text-mist-500" title={format(t.views, { n: post.views })}>
            <Eye className="size-3.5" aria-hidden />
            {post.views}
          </span>
          <LikeButton postId={post.id} initialLiked={liked} initialCount={post.likes_count} locale={locale} labels={t} variant="compact" />
        </div>
      </div>
    </article>
  );
}
