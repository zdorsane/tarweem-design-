import { notFound } from "next/navigation";
import { DashboardNav } from "@/components/market/DashboardNav";
import { MarketHeader } from "@/components/market/MarketHeader";
import { FormMessage } from "@/components/market/forms";
import { getDictionary, isLocale } from "@/lib/i18n";
import { requireProfile } from "@/lib/market/session";

// Per-user pages: always rendered on request, never prerendered.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  const profile = await requireProfile(locale);
  return (
    <>
      <MarketHeader locale={locale} d={d} profile={profile} />
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[240px_1fr] lg:py-12">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <DashboardNav locale={locale} d={d} role={profile.role} />
        </aside>
        <main id="main" className="min-w-0">
          {profile.is_suspended && (
            <div className="mb-6">
              <FormMessage error={d.dashboard.suspended} />
            </div>
          )}
          {children}
        </main>
      </div>
    </>
  );
}
