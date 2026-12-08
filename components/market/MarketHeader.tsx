import { LayoutDashboard, LogOut, Sparkles } from "lucide-react";
import { Suspense } from "react";
import { Logo } from "@/components/layout/Logo";
import { signOut } from "@/lib/actions/auth";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/market/types";
import { LocaleSwitch } from "./LocaleSwitch";

export function MarketHeader({ locale, d, profile }: { locale: Locale; d: Dictionary; profile: Profile | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-mist-200 bg-white/85 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center justify-between gap-3">
        <a href={`/${locale}/inspiration`} className="flex shrink-0 items-center gap-3" aria-label={d.common.brand}>
          <Logo className="!h-[18px] min-[380px]:!h-5 sm:!h-6" />
          <span className="hidden rounded-full bg-coral-500/15 px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-coral-700 sm:inline">
            Marketplace
          </span>
        </a>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            href={`/${locale}/inspiration`}
            className="hidden h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink-700 transition-colors hover:bg-mist-100 sm:inline-flex"
          >
            <Sparkles className="size-4 text-coral-500" aria-hidden />
            <span className="hidden sm:inline">{d.nav.inspiration}</span>
          </a>
          <Suspense>
            <LocaleSwitch locale={locale} label={d.common.switchTo} />
          </Suspense>
          {profile ? (
            <>
              <a
                href={`/${locale}/dashboard`}
                className="hidden h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink-700 transition-colors hover:bg-mist-100 sm:inline-flex"
              >
                <LayoutDashboard className="size-4" aria-hidden />
                {d.nav.dashboard}
              </a>
              <form action={signOut.bind(null, locale)}>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-ink-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-coral-500 hover:text-ink-950"
                >
                  <LogOut className="size-4 rtl:rotate-180" aria-hidden />
                  <span className="hidden sm:inline">{d.nav.logout}</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <a href={`/${locale}/login`} className="hidden h-10 items-center rounded-full px-4 text-sm font-semibold text-ink-700 hover:bg-mist-100 sm:inline-flex">
                {d.nav.login}
              </a>
              <a href={`/${locale}/signup`} className="inline-flex h-10 items-center whitespace-nowrap rounded-full bg-ink-900 px-3 text-[13px] font-semibold text-white hover:bg-coral-500 hover:text-ink-950 min-[380px]:text-sm sm:px-4">
                {d.nav.signup}
              </a>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
