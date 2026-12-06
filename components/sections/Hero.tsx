"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowDownRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { hero } from "@/lib/content";
import { Button } from "../ui/Button";
import { Magnetic } from "../motion/Magnetic";

const EASE = [0.16, 1, 0.3, 1] as const;
const START = 0.9; // aligns with the intro curtain

function useLayer(sx: MotionValue<number>, sy: MotionValue<number>, depth: number) {
  return { x: useTransform(sx, (v) => v * depth), y: useTransform(sy, (v) => v * depth) };
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setWordIndex((i) => (i + 1) % hero.rotatingWords.length), 2600);
    return () => clearInterval(id);
  }, [reduce]);

  // Scroll parallax
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 160]);
  const visualRotate = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -6]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, reduce ? 1 : 0]);

  // Pointer parallax (fine pointers only)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  const l1 = useLayer(sx, sy, -16);
  const l2 = useLayer(sx, sy, 30);
  const l3 = useLayer(sx, sy, -40);
  const l4 = useLayer(sx, sy, 22);
  const l5 = useLayer(sx, sy, 48);
  const blobs = useLayer(sx, sy, -60);

  const enter = (delay: number, y = 24) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease: EASE, delay: START + delay },
  });

  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-[84px]">
      {/* Animated colour field */}
      <motion.div style={blobs} className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -right-[10%] -top-[20%] size-[46rem] animate-blob rounded-full bg-brand-300/45 blur-[110px]" />
        <div className="absolute right-[18%] top-[35%] size-[26rem] animate-blob rounded-full bg-coral-300/35 blur-[100px] [animation-delay:-6s]" />
        <div className="absolute -left-[12%] bottom-[-10%] size-[30rem] animate-blob rounded-full bg-sun-300/40 blur-[110px] [animation-delay:-12s]" />
      </motion.div>
      <div className="grid-lines pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_60%_at_60%_40%,black,transparent)]" aria-hidden />

      <div className="container-x grid min-h-[calc(100svh-84px)] items-center gap-16 pb-20 pt-10 lg:grid-cols-12 lg:gap-8">
        {/* Copy */}
        <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 lg:col-span-7">
          <motion.p {...enter(0, 16)} className="eyebrow inline-flex items-center gap-3 rounded-full bg-white/80 py-2 pl-2 pr-4 text-ink-700 shadow-[var(--shadow-soft)] ring-1 ring-mist-200 backdrop-blur">
            <span className="relative grid size-6 place-items-center rounded-full bg-coral-500/15">
              <span className="size-2 rounded-full bg-coral-500" />
              <span className="absolute inset-0 animate-ping rounded-full bg-coral-500/25 [animation-duration:2.4s]" />
            </span>
            {hero.eyebrow}
          </motion.p>

          <h1 id="hero-title" className="display-xl mt-8 text-ink-900">
            <span className="sr-only">
              {hero.headlineStart} {hero.rotatingWords[0]} {hero.headlineEnd}
            </span>
            <span aria-hidden className="block overflow-hidden pb-[0.12em]">
              <motion.span
                className="flex flex-wrap items-baseline gap-x-[0.28em]"
                initial={reduce ? { opacity: 0 } : { y: "110%", rotate: 3 }}
                animate={reduce ? { opacity: 1 } : { y: "0%", rotate: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: START + 0.1 }}
              >
                {hero.headlineStart}
                <span className="relative inline-grid">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={hero.rotatingWords[wordIndex]}
                      className="accent-script col-start-1 row-start-1 !text-brand-500"
                      initial={{ y: "70%", opacity: 0, rotate: 8, filter: "blur(8px)" }}
                      animate={{ y: "0%", opacity: 1, rotate: -2, filter: "blur(0px)" }}
                      exit={{ y: "-70%", opacity: 0, rotate: -10, filter: "blur(8px)" }}
                      transition={{ duration: 0.7, ease: EASE }}
                    >
                      {hero.rotatingWords[wordIndex]}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </motion.span>
            </span>
            <span aria-hidden className="relative block overflow-hidden pb-[0.18em]">
              <motion.span
                className="block"
                initial={reduce ? { opacity: 0 } : { y: "110%", rotate: 3 }}
                animate={reduce ? { opacity: 1 } : { y: "0%", rotate: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: START + 0.22 }}
              >
                {hero.headlineEnd}
              </motion.span>
              {/* Hand-drawn underline */}
              <svg viewBox="0 0 420 24" className="absolute bottom-0 left-[1.4em] h-[0.28em] w-[62%]" fill="none" aria-hidden>
                <motion.path
                  d="M4 16 C 80 4, 160 4, 236 12 S 360 22, 416 8"
                  stroke="var(--color-coral-500)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.1, ease: EASE, delay: START + 0.9 }}
                />
              </svg>
            </span>
          </h1>

          <motion.p {...enter(0.45)} className="lead mt-8 max-w-xl text-pretty">
            {hero.description}
          </motion.p>

          <motion.div {...enter(0.6)} className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnetic className="block sm:inline-block">
              <Button href={hero.primaryCta.href} className="w-full sm:w-auto">
                {hero.primaryCta.label}
              </Button>
            </Magnetic>
            <Magnetic className="block sm:inline-block">
              <Button href={hero.secondaryCta.href} variant="secondary" className="w-full sm:w-auto">
                {hero.secondaryCta.label}
              </Button>
            </Magnetic>
          </motion.div>
        </motion.div>

        {/* Visual composition */}
        <motion.div style={{ y: visualY, rotate: visualRotate }} className="relative mx-auto aspect-[4/4.3] w-full max-w-[520px] lg:col-span-5 lg:max-w-none" aria-hidden>
          {/* Main panel */}
          <motion.div style={l1} className="absolute inset-x-[7%] bottom-[9%] top-[5%]">
            <motion.div
              className="noise relative h-full w-full overflow-hidden rounded-[2.2rem] bg-ink-900 shadow-[0_50px_100px_-30px_rgb(5_47_51/0.7)]"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, clipPath: "inset(20% 20% 20% 20% round 2.2rem)" }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 2.2rem)" }}
              transition={{ duration: 1.4, ease: EASE, delay: START + 0.1 }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgb(48_195_204/0.7),transparent_50%),radial-gradient(circle_at_15%_95%,rgb(255_107_87/0.55),transparent_45%),radial-gradient(circle_at_90%_95%,rgb(255_209_102/0.35),transparent_40%)]" />
              <div className="grid-lines-dark absolute inset-0 [background-size:40px_40px]" />
              <ConstructionSVG reduce={!!reduce} />
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                <div>
                  <p className="font-display text-2xl font-extrabold tracking-tight">
                    Form <span className="font-script text-sun-300">&amp;</span> function
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/60">Construction grid</p>
                </div>
                <span className="font-display text-sm text-brand-300">01</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Palette card */}
          <motion.div style={l2} className="absolute -left-2 top-[48%] w-[48%] sm:-left-8">
            <motion.div {...enter(0.7, 40)}>
              <div className="animate-float rounded-2xl bg-white p-3.5 shadow-[var(--shadow-lift)] ring-1 ring-mist-200">
                <div className="grid grid-cols-4 gap-1.5">
                  {["bg-brand-500", "bg-coral-500", "bg-sun-400", "bg-ink-900"].map((c) => (
                    <span key={c} className={`${c} aspect-square rounded-lg`} />
                  ))}
                </div>
                <p className="mt-3 flex items-center justify-between text-[0.7rem] font-semibold text-ink-700">
                  Palette <span className="font-mono text-mist-500">#13ADB6</span>
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Type specimen */}
          <motion.div style={l3} className="absolute -right-1 top-0 w-[36%] sm:-right-5">
            <motion.div {...enter(0.85, 40)}>
              <div className="animate-float rounded-2xl bg-white/95 p-4 shadow-[var(--shadow-lift)] ring-1 ring-mist-200 [animation-delay:-3s]">
                <p className="font-display text-5xl font-extrabold leading-none tracking-tight text-ink-900">
                  A<span className="font-script font-bold text-coral-500">a</span>
                </p>
                <div className="mt-3 h-px bg-mist-200" />
                <p className="mt-2 text-[0.7rem] font-semibold text-mist-600">Sans · Script</p>
              </div>
            </motion.div>
          </motion.div>

          {/* Rotating badge */}
          <motion.div style={l4} className="absolute -bottom-2 right-[2%] sm:-right-3">
            <motion.a
              href="#inspiration"
              tabIndex={-1}
              className="pointer-events-auto relative grid size-32 place-items-center rounded-full bg-coral-500 text-ink-950 shadow-[0_25px_50px_-15px_rgb(255_107_87/0.8)] sm:size-36"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.5, rotate: -90 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 140, damping: 16, delay: START + 1 }}
              whileHover={{ scale: 1.08 }}
            >
              <svg viewBox="0 0 120 120" className="absolute inset-0 size-full animate-spin-slow">
                <defs>
                  <path id="badge-circle" d="M60 60 m -44 0 a 44 44 0 1 1 88 0 a 44 44 0 1 1 -88 0" />
                </defs>
                <text fontSize="9.5" fontWeight="700" fill="currentColor" fontFamily="var(--font-open-sans)">
                  <textPath href="#badge-circle" textLength="272" lengthAdjust="spacing">
                    TAKWEEN DESIGN · CREATIVE STUDIO ·
                  </textPath>
                </text>
              </svg>
              <span className="grid size-12 place-items-center rounded-full bg-ink-900 text-white">
                <ArrowDownRight className="size-5" />
              </span>
            </motion.a>
          </motion.div>

          {/* Playful shapes */}
          <motion.div style={l5} className="absolute -left-4 top-[6%]">
            <motion.div {...enter(1.1, 20)}>
              <svg viewBox="0 0 60 60" className="size-14 animate-wiggle text-sun-400">
                <path d="M30 2l6.5 21.5L58 30l-21.5 6.5L30 58l-6.5-21.5L2 30l21.5-6.5z" fill="currentColor" />
              </svg>
            </motion.div>
          </motion.div>
          <motion.div style={l3} className="absolute bottom-[26%] right-[-4%] hidden sm:block">
            <motion.div {...enter(1.2, 20)}>
              <div className="size-16 animate-float rounded-full border-[10px] border-brand-400 [animation-delay:-5s]" />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div {...enter(1.3, 0)} className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.25em] text-mist-500 lg:flex" aria-hidden>
        Scroll
        <span className="relative h-10 w-px overflow-hidden bg-mist-300">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-coral-500"
            animate={reduce ? undefined : { y: ["-100%", "200%"] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </section>
  );
}

/** Geometric construction lines drawn on load — a nod to logo construction grids. */
function ConstructionSVG({ reduce }: { reduce: boolean }) {
  const draw = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: 2, ease: EASE, delay: START + delay },
        };
  return (
    <svg viewBox="0 0 400 440" className="absolute inset-0 h-full w-full" fill="none">
      <motion.circle cx="200" cy="200" r="130" stroke="rgb(255 255 255 / 0.22)" strokeWidth="1" {...draw(0.5)} />
      <motion.circle cx="200" cy="200" r="80" stroke="rgb(106 217 224 / 0.9)" strokeWidth="1.5" {...draw(0.7)} />
      <motion.circle cx="265" cy="200" r="65" stroke="rgb(255 255 255 / 0.18)" strokeWidth="1" {...draw(0.9)} />
      <motion.circle cx="135" cy="200" r="65" stroke="rgb(255 255 255 / 0.18)" strokeWidth="1" {...draw(0.9)} />
      <motion.line x1="40" y1="200" x2="360" y2="200" stroke="rgb(255 255 255 / 0.25)" strokeDasharray="4 6" {...draw(1)} />
      <motion.line x1="200" y1="40" x2="200" y2="360" stroke="rgb(255 255 255 / 0.25)" strokeDasharray="4 6" {...draw(1)} />
      <motion.path d="M200 120 A80 80 0 0 1 280 200" stroke="#30c3cc" strokeWidth="7" strokeLinecap="round" {...draw(1.3)} />
      <motion.path d="M120 200 A80 80 0 0 1 200 120" stroke="#ff6b57" strokeWidth="7" strokeLinecap="round" {...draw(1.5)} />
      <motion.path d="M200 280 A80 80 0 0 1 120 200" stroke="#ffd166" strokeWidth="7" strokeLinecap="round" {...draw(1.7)} />
      {[
        [200, 70],
        [330, 200],
        [200, 330],
        [70, 200],
      ].map(([cx, cy], i) => (
        <motion.circle
          key={i}
          cx={cx}
          cy={cy}
          r="4"
          fill="white"
          initial={reduce ? undefined : { scale: 0 }}
          animate={reduce ? undefined : { scale: 1 }}
          transition={{ delay: START + 1.4 + i * 0.08, type: "spring", stiffness: 300, damping: 15 }}
        />
      ))}
    </svg>
  );
}
