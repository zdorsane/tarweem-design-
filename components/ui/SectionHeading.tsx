import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  id?: string;
  className?: string;
};

export function SectionHeading({ eyebrow, title, intro, tone = "light", align = "left", id, className }: Props) {
  const dark = tone === "dark";
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-3xl", className)}>
      <Reveal>
        <p className={cn("eyebrow flex items-center gap-3", align === "center" && "justify-center", dark ? "text-brand-300" : "text-brand-700")}>
          <span className="h-px w-8 bg-current" aria-hidden />
          {eyebrow}
        </p>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 id={id} className={cn("display-lg mt-5 text-balance", dark ? "text-white" : "text-ink-900")}>
          {title}
        </h2>
      </Reveal>
      {intro && (
        <Reveal delay={0.16}>
          <p className={cn("lead mt-6 text-pretty", dark && "!text-mist-400")}>{intro}</p>
        </Reveal>
      )}
    </div>
  );
}
