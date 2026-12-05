import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/market/AuthShell";
import { LoginForm } from "@/components/market/AuthForms";
import { FormMessage } from "@/components/market/forms";
import { getDictionary, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.login } : {};
}

export default async function LoginPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string; error?: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { next, error } = await searchParams;
  const d = getDictionary(locale);
  return (
    <AuthShell
      locale={locale}
      d={d}
      title={d.auth.loginTitle}
      subtitle={d.auth.loginSubtitle}
      footer={
        <>
          {d.auth.noAccount}{" "}
          <a href={`/${locale}/signup`} className="font-semibold text-brand-700 hover:underline">
            {d.nav.signup}
          </a>
        </>
      }
    >
      {error === "confirm" && (
        <div className="mb-5">
          <FormMessage error={d.auth.confirmFailed} />
        </div>
      )}
      <LoginForm locale={locale} t={d.auth} next={next} />
    </AuthShell>
  );
}
