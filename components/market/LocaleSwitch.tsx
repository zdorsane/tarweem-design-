"use client";

import { Languages } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n";

/** Links to the same page in the other language. */
export function LocaleSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const other: Locale = locale === "fr" ? "ar" : "fr";
  const href = pathname.replace(/^\/(fr|ar)(?=\/|$)/, `/${other}`) + (search.size ? `?${search}` : "");
  return (
    <a
      href={href}
      hrefLang={other}
      lang={other}
      className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink-700 ring-1 ring-inset ring-mist-200 transition-colors hover:bg-ink-900 hover:text-white"
    >
      <Languages className="size-4" aria-hidden />
      {label}
    </a>
  );
}
