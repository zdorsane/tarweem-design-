import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { moderateDesignForm } from "@/lib/actions/inspiration";
import { createClient } from "@/lib/supabase/server";
import { format, getDictionary, isLocale } from "@/lib/i18n";
import { imageUrl } from "@/lib/market/inspiration";
import { requireProfile } from "@/lib/market/session";
import { inputClass } from "@/components/market/forms";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).moderation.title } : {};
}

type Report = { id: string; reason: keyof ReturnType<typeof getDictionary>["inspiration"]["reasons"]; details: string | null; created_at: string; post_id: string };
type Post = { id: string; title: string; cover_path: string; status: string; designer: { full_name: string } | null };

export default async function ModerationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const t = d.moderation;
  const profile = await requireProfile(locale);
  if (profile.role !== "admin") redirect(`/${locale}/dashboard`);

  const supabase = await createClient();
  const { data: reports } = await supabase
    .from("design_reports")
    .select("id, reason, details, created_at, post_id")
    .eq("resolved", false)
    .order("created_at", { ascending: false })
    .limit(200);
  const open = (reports ?? []) as Report[];
  const reportedIds = [...new Set(open.map((r) => r.post_id))];

  const [{ data: reported }, { data: hidden }] = await Promise.all([
    reportedIds.length
      ? supabase.from("design_posts").select("id, title, cover_path, status, designer:profiles!design_posts_designer_id_fkey(full_name)").in("id", reportedIds)
      : Promise.resolve({ data: [] }),
    supabase
      .from("design_posts")
      .select("id, title, cover_path, status, designer:profiles!design_posts_designer_id_fkey(full_name)")
      .neq("status", "published")
      .order("updated_at", { ascending: false })
      .limit(50),
  ]);

  const Item = ({ post, children }: { post: Post; children: React.ReactNode }) => (
    <li className="grid gap-4 rounded-3xl bg-white p-4 ring-1 ring-mist-200 sm:grid-cols-[160px_1fr]">
      <a href={`/${locale}/inspiration/${post.id}`} target="_blank" rel="noopener noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl(post.cover_path)} alt={post.title} className="aspect-[4/3] w-full rounded-2xl object-cover" />
      </a>
      <div className="min-w-0 space-y-3">
        <div>
          <p className="font-bold text-ink-900">{post.title}</p>
          <p className="text-sm text-mist-600">{post.designer?.full_name}</p>
        </div>
        {children}
      </div>
    </li>
  );

  const actionBtn = "h-9 rounded-full px-3 text-xs font-bold ring-1 ring-inset";

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-mist-600">{t.subtitle}</p>

      {(reported ?? []).length === 0 ? (
        <p className="mt-8 rounded-3xl bg-white p-8 text-center text-mist-600 ring-1 ring-mist-200">{t.none}</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {((reported ?? []) as unknown as Post[]).map((post) => {
            const rs = open.filter((r) => r.post_id === post.id);
            return (
              <Item key={post.id} post={post}>
                <p className="text-sm font-semibold text-red-700">{format(t.reports, { n: rs.length })}</p>
                <ul className="space-y-1 text-sm text-ink-800">
                  {rs.map((r) => (
                    <li key={r.id}>
                      • {d.inspiration.reasons[r.reason] ?? r.reason}
                      {r.details ? ` — ${r.details}` : ""}
                    </li>
                  ))}
                </ul>
                <form className="space-y-2">
                  <input name="note" maxLength={500} placeholder={t.notePlaceholder} className={inputClass + " !py-2 text-sm"} />
                  <div className="flex flex-wrap gap-2">
                    <button formAction={moderateDesignForm.bind(null, locale, post.id, "hidden")} className={`${actionBtn} bg-sun-300 text-ink-900 ring-sun-300`}>
                      {t.hide}
                    </button>
                    <button formAction={moderateDesignForm.bind(null, locale, post.id, "removed")} className={`${actionBtn} bg-red-600 text-white ring-red-600`}>
                      {t.remove}
                    </button>
                    <button formAction={moderateDesignForm.bind(null, locale, post.id, "published")} className={`${actionBtn} bg-white text-ink-800 ring-mist-200`}>
                      {t.dismiss}
                    </button>
                  </div>
                </form>
              </Item>
            );
          })}
        </ul>
      )}

      {(hidden ?? []).length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-xl font-bold text-ink-900">{t.hiddenList}</h2>
          <ul className="mt-4 space-y-4">
            {((hidden ?? []) as unknown as Post[]).map((post) => (
              <Item key={post.id} post={post}>
                <p className="text-sm text-mist-600">{post.status === "removed" ? d.portfolio.removed : d.portfolio.hidden}</p>
                <form>
                  <button formAction={moderateDesignForm.bind(null, locale, post.id, "published")} className={`${actionBtn} bg-brand-500 text-ink-950 ring-brand-500`}>
                    {t.restore}
                  </button>
                </form>
              </Item>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
