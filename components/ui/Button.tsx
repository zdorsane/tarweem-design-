import { ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "dark" | "coral" | "light-outline";

// base colours + the colour that wipes in on hover
const styles: Record<Variant, { base: string; fill: string }> = {
  primary: {
    base: "bg-brand-500 text-ink-950 shadow-[0_12px_32px_-10px_rgb(19_173_182/0.7)] hover:shadow-[0_18px_40px_-12px_rgb(255_107_87/0.7)]",
    fill: "bg-coral-500",
  },
  secondary: { base: "bg-white text-ink-900 ring-1 ring-inset ring-mist-200 hover:text-white hover:ring-ink-900", fill: "bg-ink-900" },
  dark: { base: "bg-ink-900 text-white hover:text-ink-950", fill: "bg-sun-400" },
  coral: { base: "bg-coral-500 text-ink-950 shadow-[0_12px_32px_-10px_rgb(255_107_87/0.7)]", fill: "bg-sun-400" },
  "light-outline": { base: "text-white ring-1 ring-inset ring-white/25 hover:text-ink-950", fill: "bg-white" },
};

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  icon?: boolean;
  children: ReactNode;
};

export function Button({ variant = "primary", icon = true, className, children, ...rest }: Props) {
  const s = styles[variant];
  return (
    <a
      {...rest}
      className={cn(
        "group/btn relative isolate inline-flex h-13 items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 text-[0.95rem] font-bold tracking-tight [clip-path:inset(0_round_9999px)]",
        "transition-all duration-500 ease-out-expo hover:-translate-y-0.5 active:scale-[0.97]",
        s.base,
        className,
      )}
    >
      {/* Liquid fill wipe */}
      <span
        className={cn(
          "absolute inset-x-0 bottom-0 -z-10 h-[220%] translate-y-full rounded-[50%_50%_0_0] transition-[transform,border-radius] duration-700 ease-out-expo group-hover/btn:translate-y-[18%] group-hover/btn:rounded-none",
          s.fill,
        )}
        aria-hidden
      />
      <span className="relative">{children}</span>
      {icon && (
        <span className="relative grid size-5 place-items-center overflow-hidden" aria-hidden>
          <ArrowUpRight className="size-4.5 transition-transform duration-500 ease-out-expo group-hover/btn:-translate-y-5 group-hover/btn:translate-x-5" />
          <ArrowUpRight className="absolute size-4.5 -translate-x-5 translate-y-5 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" />
        </span>
      )}
    </a>
  );
}
