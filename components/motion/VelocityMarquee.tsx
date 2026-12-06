"use client";

import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

/** Infinite marquee whose speed, direction and skew react to scroll velocity. */
export function VelocityMarquee({
  items,
  baseVelocity = -2.5,
  className,
  tone = "light",
  size = "lg",
}: {
  items: string[];
  baseVelocity?: number;
  className?: string;
  tone?: "light" | "dark";
  size?: "lg" | "sm";
}) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const skew = useTransform(velocity, [-2500, 0, 2500], [8, 0, -8]);
  const x = useTransform(base, (v) => `${wrap(-25, 0, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * baseVelocity * (delta / 1000);
    if (factor.get() < 0) dir.current = -1;
    else if (factor.get() > 0) dir.current = 1;
    move += dir.current * move * factor.get();
    base.set(base.get() + move);
  });

  const accents = ["text-coral-500", "text-sun-400", "text-brand-400"];
  const row = items.map((t, i) => (
    <span key={i} className="flex items-center gap-[0.35em] pr-[0.35em]">
      <span className={cn(i % 2 === 1 && "text-outline")}>{t}</span>
      <span className={cn("inline-block text-[0.45em]", accents[i % 3])}>{"✺"}</span>
    </span>
  ));

  return (
    <div className={cn("overflow-hidden py-6", className)} aria-hidden>
      <motion.div
        className={cn(
          "flex w-max whitespace-nowrap font-display font-extrabold leading-[1.1] tracking-[-0.04em]",
          size === "sm" ? "text-[clamp(1.75rem,5vw,3.75rem)]" : "text-[clamp(3rem,9vw,8.5rem)]",
          tone === "dark" ? "text-white" : "text-ink-900",
        )}
        style={{ x, skewX: reduce ? 0 : skew, ["--stroke" as string]: tone === "dark" ? "#ffffff" : "var(--color-ink-900)" }}
      >
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className="flex">
            {row}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
