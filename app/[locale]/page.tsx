import { redirect } from "next/navigation";
import { isLocale } from "@/lib/i18n";

// The locale root opens the public Inspiration gallery.
export default async function LocaleHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${isLocale(locale) ? locale : "fr"}/inspiration`);
}
