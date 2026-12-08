import "server-only";
import { createClient } from "@/lib/supabase/server";
import { SUPABASE_URL } from "@/lib/supabase/env";

export const PAGE_SIZE = 24;

export type PostCard = {
  id: string;
  title: string;
  cover_path: string;
  likes_count: number;
  views: number;
  created_at: string;
  status: "published" | "hidden" | "removed";
  designer: { id: string; full_name: string; avatar_url: string | null } | null;
  category: { slug: string; name_fr: string; name_ar: string } | null;
};

export type PostDetail = PostCard & {
  description: string | null;
  tags: string[];
  designer_id: string;
  moderation_note: string | null;
  images: { id: string; path: string; sort: number }[];
};

export type Category = { id: number; slug: string; name_fr: string; name_ar: string };

const CARD_SELECT =
  "id, title, cover_path, likes_count, views, created_at, status, designer:profiles!design_posts_designer_id_fkey(id, full_name, avatar_url), category:categories(slug, name_fr, name_ar)";

/** Public URL of an object in the public "inspiration" bucket. */
export function imageUrl(path: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/inspiration/${path.split("/").map(encodeURIComponent).join("/")}`;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("id, slug, name_fr, name_ar").eq("is_active", true).order("sort");
  return data ?? [];
}

export async function listPosts(opts: { q?: string; category?: string; sort?: "popular" | "newest"; page?: number; designerId?: string; excludeId?: string; limit?: number }) {
  const supabase = await createClient();
  const limit = opts.limit ?? PAGE_SIZE * Math.max(1, opts.page ?? 1);
  let query = supabase.from("design_posts").select(CARD_SELECT, { count: "exact" }).eq("status", "published");

  if (opts.designerId) query = query.eq("designer_id", opts.designerId);
  if (opts.excludeId) query = query.neq("id", opts.excludeId);
  if (opts.category) {
    const { data: cat } = await supabase.from("categories").select("id").eq("slug", opts.category).maybeSingle();
    if (cat) query = query.eq("category_id", cat.id);
  }
  const q = opts.q?.trim();
  if (q) query = query.textSearch("search", q.split(/\s+/).filter(Boolean).map((w) => `${w.replace(/[^\p{L}\p{N}-]/gu, "")}:*`).filter((w) => w !== ":*").join(" & "), { config: "simple" });

  query = opts.sort === "newest"
    ? query.order("created_at", { ascending: false })
    : query.order("likes_count", { ascending: false }).order("created_at", { ascending: false });

  const { data, count } = await query.range(0, limit - 1);
  return { posts: (data ?? []) as unknown as PostCard[], total: count ?? 0 };
}

export async function getPost(id: string): Promise<PostDetail | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("design_posts")
    .select(`${CARD_SELECT}, description, tags, designer_id, moderation_note, images:design_post_images(id, path, sort)`)
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const post = data as unknown as PostDetail;
  post.images = [...(post.images ?? [])].sort((a, b) => a.sort - b.sort);
  return post;
}

/** Which of these posts the current user has liked. */
export async function likedSet(postIds: string[], userId: string | null) {
  if (!userId || postIds.length === 0) return new Set<string>();
  const supabase = await createClient();
  const { data } = await supabase.from("design_likes").select("post_id").eq("user_id", userId).in("post_id", postIds);
  return new Set((data ?? []).map((r) => r.post_id as string));
}

export async function getDesigner(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, headline, bio, role, created_at")
    .eq("id", id)
    .in("role", ["designer", "admin"])
    .maybeSingle();
  return data;
}
