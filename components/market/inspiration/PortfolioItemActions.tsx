"use client";

import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { deleteDesign, setDesignVisibility } from "@/lib/actions/inspiration";
import type { Dictionary } from "@/lib/i18n";

export function PortfolioItemActions({ postId, status, locale, t }: { postId: string; status: string; locale: string; t: Dictionary["portfolio"] }) {
  const [pending, start] = useTransition();
  const btn = "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold ring-1 ring-inset transition-colors disabled:opacity-50";
  return (
    <div className="flex flex-wrap gap-2">
      {status !== "removed" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => start(() => setDesignVisibility(locale, postId, status !== "published"))}
          className={`${btn} bg-white text-ink-800 ring-mist-200 hover:ring-ink-900`}
        >
          {status === "published" ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
          {status === "published" ? t.hide : t.show}
        </button>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(t.deleteConfirm)) start(() => deleteDesign(locale, postId));
        }}
        className={`${btn} bg-white text-red-700 ring-red-200 hover:bg-red-600 hover:text-white`}
      >
        <Trash2 className="size-3.5" aria-hidden />
        {t.delete}
      </button>
    </div>
  );
}
