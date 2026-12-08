"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REASONS = ["copyright", "inappropriate", "spam", "other"] as const;

function loc(raw: string): Locale {
  return isLocale(raw) ? raw : "fr";
}

export type PublishInput = {
  id: string;
  title: string;
  description: string;
  categoryId: number | null;
  tags: string;
  paths: string[];
  ownership: boolean;
};

/**
 * Creates a post from images the browser already uploaded to
 * inspiration/<uid>/<postId>/… (storage RLS restricts that folder to the owner).
 */
export async function publishDesign(localeRaw: string, input: PublishInput): Promise<{ ok?: true; error?: string }> {
  const locale = loc(localeRaw);
  const t = getDictionary(locale).portfolio;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: getDictionary(locale).common.error };

  const title = input.title.trim();
  if (title.length < 3 || title.length > 90) return { error: t.errorTitle };
  if (!input.ownership) return { error: t.errorOwnership };
  if (!UUID.test(input.id)) return { error: getDictionary(locale).common.error };
  const prefix = `${auth.user.id}/${input.id}/`;
  const paths = input.paths.filter((p) => typeof p === "string" && p.startsWith(prefix) && !p.includes(".."));
  if (paths.length === 0) return { error: t.errorNoImages };
  if (paths.length > 8) return { error: t.errorTooMany };

  const tags = Array.from(
    new Set(
      input.tags
        .split(/[,،]/)
        .map((s) => s.trim().toLowerCase().replace(/^#/, "").slice(0, 30))
        .filter(Boolean),
    ),
  ).slice(0, 8);

  const { error } = await supabase.from("design_posts").insert({
    id: input.id,
    designer_id: auth.user.id,
    category_id: input.categoryId,
    title,
    description: input.description.trim().slice(0, 2000) || null,
    tags,
    cover_path: paths[0],
    ownership_confirmed: true,
  });
  if (error) return { error: error.message.includes("Only designers") ? t.designerOnly : getDictionary(locale).common.error };

  const { error: imgError } = await supabase
    .from("design_post_images")
    .insert(paths.map((path, sort) => ({ post_id: input.id, path, sort })));
  if (imgError) {
    await supabase.from("design_posts").delete().eq("id", input.id);
    return { error: getDictionary(locale).common.error };
  }

  revalidatePath(`/${locale}/inspiration`);
  revalidatePath(`/${locale}/dashboard/portfolio`);
  return { ok: true };
}

export async function setDesignVisibility(localeRaw: string, postId: string, visible: boolean) {
  const locale = loc(localeRaw);
  if (!UUID.test(postId)) return;
  const supabase = await createClient();
  // RLS: only the owner (or an admin) can update; the trigger prevents undoing a removal.
  await supabase.from("design_posts").update({ status: visible ? "published" : "hidden" }).eq("id", postId);
  revalidatePath(`/${locale}/dashboard/portfolio`);
  revalidatePath(`/${locale}/inspiration`);
}

export async function deleteDesign(localeRaw: string, postId: string) {
  const locale = loc(localeRaw);
  if (!UUID.test(postId)) return;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;
  const { data: images } = await supabase.from("design_post_images").select("path").eq("post_id", postId);
  const { error } = await supabase.from("design_posts").delete().eq("id", postId);
  if (!error && images?.length) await supabase.storage.from("inspiration").remove(images.map((i) => i.path));
  revalidatePath(`/${locale}/dashboard/portfolio`);
  revalidatePath(`/${locale}/inspiration`);
}

/** Toggles the current user's like. Returns needsLogin for anonymous visitors. */
export async function toggleLike(postId: string): Promise<{ liked?: boolean; count?: number; needsLogin?: boolean }> {
  if (!UUID.test(postId)) return {};
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { needsLogin: true };

  const { data: existing } = await supabase.from("design_likes").select("post_id").eq("post_id", postId).eq("user_id", auth.user.id).maybeSingle();
  if (existing) await supabase.from("design_likes").delete().eq("post_id", postId).eq("user_id", auth.user.id);
  else await supabase.from("design_likes").insert({ post_id: postId, user_id: auth.user.id });

  const { data: post } = await supabase.from("design_posts").select("likes_count").eq("id", postId).maybeSingle();
  return { liked: !existing, count: post?.likes_count ?? 0 };
}

export async function recordView(postId: string) {
  if (!UUID.test(postId)) return;
  const supabase = await createClient();
  await supabase.rpc("bump_design_view", { p_post_id: postId });
}

export async function reportDesign(
  localeRaw: string,
  postId: string,
  reason: string,
  details: string,
): Promise<{ ok?: true; error?: string; needsLogin?: boolean }> {
  const t = getDictionary(loc(localeRaw)).inspiration;
  if (!UUID.test(postId) || !REASONS.includes(reason as (typeof REASONS)[number])) return { error: t.reportTitle };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { needsLogin: true };
  const { error } = await supabase
    .from("design_reports")
    .insert({ post_id: postId, reporter_id: auth.user.id, reason, details: details.trim().slice(0, 1000) || null });
  if (error) return { error: error.code === "23505" ? t.reportAlready : getDictionary(loc(localeRaw)).common.error };
  return { ok: true };
}

/** Admin only (enforced in the database function). */
export async function moderateDesign(localeRaw: string, postId: string, status: "published" | "hidden" | "removed", note: string) {
  const locale = loc(localeRaw);
  if (!UUID.test(postId)) return;
  const supabase = await createClient();
  await supabase.rpc("moderate_design_post", { p_post_id: postId, p_status: status, p_note: note.trim().slice(0, 500) || null });
  revalidatePath(`/${locale}/dashboard/moderation`);
  revalidatePath(`/${locale}/inspiration`);
}

/** Form wrapper for the moderation page (note comes from the form). */
export async function moderateDesignForm(localeRaw: string, postId: string, status: "published" | "hidden" | "removed", form: FormData) {
  await moderateDesign(localeRaw, postId, status, String(form.get("note") ?? ""));
}
