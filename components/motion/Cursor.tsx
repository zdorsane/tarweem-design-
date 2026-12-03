"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

/** Two-part cursor: a precise coral dot and a follower ring that grows over interactive elements. */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState<"none" | "link" | "view">("none");
  const [down, setDown] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 420, damping: 34, mass: 0.6 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement;
      setHover(t.closest("[data-cursor=view]") ? "view" : t.closest("a,button,[role=tab],input,textarea,label") ? "link" : "none");
    };
    const dn = () => setDown(true);
    const up = () => setDown(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", dn);
    window.addEventListener("pointerup", up);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", dn);
      window.removeEventListener("pointerup", up);
    };
  }, [x, y]);

  if (!enabled) return null;
  const size = hover === "view" ? 96 : hover === "link" ? 54 : 34;

  return (
    <>
      <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[300] -ml-1 -mt-1 size-2 rounded-full bg-coral-500" style={{ x, y }} />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[299] grid place-items-center rounded-full border text-[0.7rem] font-bold uppercase tracking-[0.15em] text-ink-950"
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: size,
          height: size,
          scale: down ? 0.85 : 1,
          backgroundColor: hover === "view" ? "rgba(255,209,102,0.95)" : hover === "link" ? "rgba(19,173,182,0.18)" : "rgba(19,173,182,0)",
          borderColor: hover === "none" ? "rgba(8,32,41,0.3)" : "rgba(8,32,41,0)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
      >
        {hover === "view" && "View"}
      </motion.div>
    </>
  );
}
