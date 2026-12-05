import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Inbox } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { format, getDictionary, isLocale, type Dictionary, type Locale } from "@/lib/i18n";
import { requireProfile } from "@/lib/market/session";
import type { Profile } from "@/lib/market/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.dashboard } : {};
}

type Stat = { label: string; value: string | number; accent: string };
type Supabase = Awaited<ReturnType<typeof createClient>>;

const ACTIVE = ["in_progress", "delivered", "revision_requested"];

/** Exact row count, filtered by RLS and the given equality/inclusion filters. */
async function count(supabase: Supabase, table: string, eq: Record<string, string> = {}, inStatus?: string[]) {
  let q = supabase.from(table).select("*", { count: "exact", head: true });
  for (const [k, v] of Object.entries(eq)) q = q.eq(k, v);
  if (inStatus) q = q.in("status", inStatus);
  const { count: n } = await q;
  return n ?? 0;
}

async function loadStats(profile: Profile, d: Dictionary, locale: Locale): Promise<Stat[]> {
  const supabase = await createClient();
  const money = (n: number) => new Intl.NumberFormat(locale === "ar" ? "ar-DZ" : "fr-DZ").format(n) + (locale === "ar" ? " د.ج" : " DA");

  if (profile.role === "client") {
    const me = { client_id: profile.id };
    const [total, active, done] = await Promise.all([
      count(supabase, "orders", me),
      count(supabase, "orders", me, ACTIVE),
      count(supabase, "orders", { ...me, status: "completed" }),
    ]);
    return [
      { label: d.dashboard.client.orders, value: total, accent: "bg-brand-500" },
      { label: d.dashboard.client.active, value: active, accent: "bg-coral-500" },
      { label: d.dashboard.client.completed, value: done, accent: "bg-sun-400" },
    ];
  }

  if (profile.role === "designer") {
    const me = { designer_id: profile.id };
    const [services, published, active, earn] = await Promise.all([
      count(supabase, "services", me),
      count(supabase, "services", { ...me, status: "published" }),
      count(supabase, "orders", me, ACTIVE),
      supabase.from("earnings").select("amount_dzd").eq("designer_id", profile.id).eq("status", "available"),
    ]);
    const available = (earn.data ?? []).reduce((s, e: { amount_dzd: number }) => s + e.amount_dzd, 0);
    return [
      { label: d.dashboard.designer.services, value: services, accent: "bg-brand-500" },
      { label: d.dashboard.designer.published, value: published, accent: "bg-sun-400" },
      { label: d.dashboard.designer.activeOrders, value: active, accent: "bg-coral-500" },
      { label: d.dashboard.designer.earnings, value: money(available), accent: "bg-ink-900" },
    ];
  }

  const [pendingServices, pendingPayments, disputes, users] = await Promise.all([
    count(supabase, "services", { status: "pending" }),
    count(supabase, "payments", { status: "submitted" }),
    count(supabase, "disputes", { status: "open" }),
    count(supabase, "profiles"),
  ]);
  return [
    { label: d.dashboard.admin.pendingServices, value: pendingServices, accent: "bg-sun-400" },
    { label: d.dashboard.admin.pendingPayments, value: pendingPayments, accent: "bg-coral-500" },
    { label: d.dashboard.admin.openDisputes, value: disputes, accent: "bg-ink-900" },
    { label: d.dashboard.admin.users, value: users, accent: "bg-brand-500" },
  ];
}

export default async function DashboardHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const profile = await requireProfile(locale);
  const stats = await loadStats(profile, d, locale);

  return (
    <div>
      <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-mist-600 ring-1 ring-mist-200">
        {format(d.dashboard.roleBadge, { role: d.roles[profile.role] })}
      </span>
      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink-900 md:text-4xl">
        {format(d.dashboard.hello, { name: profile.full_name || d.roles[profile.role] })}
      </h1>
      <p className="mt-2 text-mist-600">{d.dashboard[profile.role].intro}</p>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="relative overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-mist-200">
            <span className={`absolute inset-y-0 start-0 w-1 ${s.accent}`} aria-hidden />
            <dt className="text-sm font-semibold text-mist-600">{s.label}</dt>
            <dd className="mt-2 font-display text-3xl font-extrabold text-ink-900">{s.value}</dd>
          </div>
        ))}
      </dl>

      {profile.role !== "admin" && (
        <div className="mt-8 flex flex-col items-start gap-4 rounded-3xl bg-white p-8 ring-1 ring-mist-200 sm:flex-row sm:items-center">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <Inbox className="size-6" aria-hidden />
          </span>
          <div className="flex-1">
            <h2 className="font-display text-lg font-bold text-ink-900">
              {profile.role === "designer" ? d.dashboard.designer.emptyTitle : d.dashboard.client.emptyTitle}
            </h2>
            <p className="mt-1 text-sm text-mist-600">{profile.role === "designer" ? d.dashboard.designer.emptyText : d.dashboard.client.emptyText}</p>
          </div>
          {profile.role === "designer" && (
            <a
              href={`/${locale}/dashboard/profile`}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-ink-900 px-5 text-sm font-bold text-white hover:bg-coral-500 hover:text-ink-950"
            >
              {d.dashboard.designer.completeProfile}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
