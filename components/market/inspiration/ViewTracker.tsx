"use client";

import { useEffect } from "react";
import { recordView } from "@/lib/actions/inspiration";

/** Counts one view per post per browser session. */
export function ViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `viewed:${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage unavailable: still count once per mount */
    }
    void recordView(postId);
  }, [postId]);
  return null;
}
