import Image from "next/image";
import { site } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Official Takween Design wordmark — vector paths built from the logo's own
 * typefaces (Segoe UI Bold + Segoe Script Bold).
 *   logo.svg        turquoise, for light backgrounds
 *   logo-light.svg  white, for dark backgrounds
 *   logo-badge.svg  white on turquoise — the original lockup
 */
const LOGO = { width: 852, height: 114 };

export function Logo({ tone = "dark", className, priority }: { tone?: "dark" | "light"; className?: string; priority?: boolean }) {
  return (
    <Image
      src={tone === "light" ? "/brand/logo-light.svg" : "/brand/logo.svg"}
      alt={site.name}
      width={LOGO.width}
      height={LOGO.height}
      priority={priority}
      unoptimized
      className={cn("h-6 w-auto select-none sm:h-7", className)}
      draggable={false}
    />
  );
}
