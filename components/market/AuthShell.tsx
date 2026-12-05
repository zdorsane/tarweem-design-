import type { ReactNode } from "react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { MarketHeader } from "./MarketHeader";
import { FormMessage } from "./forms";

export function AuthShell({ locale, d, title, subtitle, footer, children }: { locale: Locale; d: Dictionary; title: string; subtitle: string; footer: ReactNode; children: ReactNode }) {
  return (
    <>
      <MarketHeader locale={locale} d={d} profile={null} />
      <main className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute -top-40 end-[-10%] -z-10 size-[36rem] rounded-full bg-brand-300/30 blur-[120px]" aria-hidden />
        <div className="pointer-events-none absolute bottom-[-10%] start-[-10%] -z-10 size-[30rem] rounded-full bg-coral-300/25 blur-[120px]" aria-hidden />
        <div className="container-x grid min-h-[calc(100svh-4rem)] place-items-center py-12">
          <div className="w-full max-w-md rounded-[2rem] bg-white/90 p-7 shadow-[var(--shadow-lift)] ring-1 ring-mist-200 backdrop-blur sm:p-10">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900">{title}</h1>
            <p className="mt-2 text-mist-600">{subtitle}</p>
            <div className="mt-8">{isSupabaseConfigured ? children : <FormMessage error={d.common.notConfigured} />}</div>
            <div className="mt-8 border-t border-mist-200 pt-6 text-center text-sm text-mist-600">{footer}</div>
          </div>
        </div>
      </main>
    </>
  );
}
