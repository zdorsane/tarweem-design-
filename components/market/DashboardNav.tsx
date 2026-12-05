"use client";

import { LayoutDashboard, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Role } from "@/lib/market/types";
import { cn } from "@/lib/utils";

/** Sidebar on desktop, horizontal scroller on mobile. Items grow with each phase. */
export function DashboardNav({ locale, d, role }: { locale: Locale; d: Dictionary; role: Role }) {
  const pathname = usePathname();
  const base = `/${locale}/dashboard`;
  const items = [
    { href: base, label: d.nav.dashboard, Icon: LayoutDashboard, exact: true },
    { href: `${base}/profile`, label: d.nav.profile, Icon: UserRound },
  ];
  void role; // role-specific items (services, orders, moderation…) are added in later phases
  return (
    <nav aria-label={d.nav.menu} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
      {items.map(({ href, label, Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <a
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors",
              active ? "bg-ink-900 text-white" : "text-ink-700 hover:bg-white hover:text-ink-900",
            )}
          >
            <Icon className="size-4.5" aria-hidden />
            {label}
          </a>
        );
      })}
    </nav>
  );
}
