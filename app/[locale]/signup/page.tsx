import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/market/AuthShell";
import { SignupForm } from "@/components/market/AuthForms";
import { getDictionary, isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.signup } : {};
}

export default async function SignupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDictionary(locale);
  return (
    <AuthShell
      locale={locale}
      d={d}
      title={d.auth.signupTitle}
      subtitle={d.auth.signupSubtitle}
      footer={
        <>
          {d.auth.haveAccount}{" "}
          <a href={`/${locale}/login`} className="font-semibold text-brand-700 hover:underline">
            {d.nav.login}
          </a>
        </>
      }
    >
      <SignupForm locale={locale} t={d.auth} />
    </AuthShell>
  );
}
