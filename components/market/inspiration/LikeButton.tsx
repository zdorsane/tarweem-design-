"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleLike } from "@/lib/actions/inspiration";
import { cn } from "@/lib/utils";

type Props = {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
  locale: string;
  labels: { like: string; unlike: string };
  variant?: "pill" | "compact";
};

export function LikeButton({ postId, initialLiked, initialCount, locale, labels, variant = "pill" }: Props) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [pending, start] = useTransition();
  const router = useRouter();

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // optimistic update, reconciled with the server response
    setLiked(!liked);
    setCount((c) => Math.max(0, c + (liked ? -1 : 1)));
    start(async () => {
      const res = await toggleLike(postId);
      if (res.needsLogin) {
        setLiked(liked);
        setCount(initialCount);
        router.push(`/${locale}/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (typeof res.liked === "boolean") setLiked(res.liked);
      if (typeof res.count === "number") setCount(res.count);
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-pressed={liked}
      aria-label={liked ? labels.unlike : labels.like}
      className={cn(
        "group/like inline-flex items-center gap-1.5 rounded-full font-semibold transition-all duration-300 active:scale-90",
        variant === "pill" ? "h-10 px-4 text-sm ring-1 ring-inset" : "h-8 px-2.5 text-xs",
        liked
          ? variant === "pill" ? "bg-coral-500 text-white ring-coral-500" : "text-coral-600"
          : variant === "pill" ? "bg-white text-ink-800 ring-mist-200 hover:ring-coral-400" : "text-mist-600 hover:text-coral-600",
      )}
    >
      <Heart className={cn("size-4 transition-transform duration-300 group-hover/like:scale-110", liked && "fill-current")} aria-hidden />
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
