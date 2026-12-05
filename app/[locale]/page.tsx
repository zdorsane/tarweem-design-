import { redirect } from "next/navigation";
import { isLocale } from "@/lib/i18n";

// The public marketplace page arrives in a later phase; until then the locale root opens the dashboard.
export default async function LocaleHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${isLocale(locale) ? locale : "fr"}/dashboard`);
}
