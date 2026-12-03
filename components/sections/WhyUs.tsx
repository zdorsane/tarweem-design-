"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type PointerEvent } from "react";
import { whyUs } from "@/lib/content";
import { SectionHeading } from "../ui/SectionHeading";
import { RevealGroup, RevealItem } from "../ui/Reveal";

const SPOT = ["19 173 182", "255 107 87", "255 209 102", "106 217 224"];
const NUM = ["group-hover:text-brand-400", "group-hover:text-coral-400", "group-hover:text-sun-400", "group-hover:text-brand-300"];
const DOT = ["bg-brand-400", "bg-coral-400", "bg-sun-400", "bg-brand-300"];

function onSpot(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}

export function WhyUs() {
  const processRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: processRef, offset: ["start 85%", "end 55%"] });
  const progress = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0, 1]);

  return (
    <section id="why" aria-labelledby="why-title" className="noise section-y relative isolate overflow-hidden bg-ink-950 text-white">
      <div className="grid-lines-dark pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" aria-hidden />
      <div className="pointer-events-none absolute -left-40 top-20 -z-10 size-[36rem] animate-blob rounded-full bg-brand-500/20 blur-[140px]" aria-hidden />
      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 size-[30rem] animate-blob rounded-full bg-coral-500/15 blur-[140px] [animation-delay:-8s]" aria-hidden />

      <div className="container-x">
        <SectionHeading
          id="why-title"
          tone="dark"
          eyebrow={whyUs.eyebrow}
          title={
            <>
              Considered design, from first idea to <span className="accent-script accent-script-light">final detail.</span>
            </>
          }
        />

        <RevealGroup className="mt-16 grid gap-4 sm:grid-cols-2">
          {whyUs.points.map((p, i) => (
            <RevealItem key={p.title}>
              <div
                onPointerMove={onSpot}
                className="group relative h-full overflow-hidden rounded-[1.75rem] bg-white/[0.03] p-8 ring-1 ring-white/10 transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:ring-white/20 md:p-10"
                style={{ ["--spot" as string]: SPOT[i % 4] }}
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: "radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), rgb(var(--spot) / 0.22), transparent 60%)" }}
                  aria-hidden
                />
                <span className={`relative font-display text-6xl font-extrabold text-white/10 transition-colors duration-500 ${NUM[i % 4]}`}>0{i + 1}</span>
                <h3 className="relative mt-8 font-display text-2xl font-bold tracking-tight md:text-[1.7rem]">{p.title}</h3>
                <p className="relative mt-3 max-w-md leading-relaxed text-mist-400">{p.text}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        {/* Process */}
        <div ref={processRef} className="relative mt-24">
          <p className="eyebrow text-mist-400">How we work</p>
          <div className="relative mt-10">
            <div className="absolute left-0 right-0 top-[9px] hidden h-0.5 bg-white/10 md:block" aria-hidden />
            <motion.div style={{ scaleX: progress }} className="absolute left-0 right-0 top-[9px] hidden h-0.5 origin-left bg-[image:var(--gradient-sunset)] md:block" aria-hidden />
            <RevealGroup as="ol" className="grid gap-10 md:grid-cols-4 md:gap-8">
              {whyUs.process.map((s, i) => (
                <RevealItem as="li" key={s.step} className="relative pl-9 md:pl-0">
                  <span className="absolute left-0 top-0 grid size-5 place-items-center rounded-full bg-ink-950 ring-2 ring-white/20 md:relative" aria-hidden>
                    <span className={`size-2.5 rounded-full ${DOT[i % 4]}`} />
                  </span>
                  <p className="font-script text-xl font-bold text-sun-300 md:mt-6">{s.step}</p>
                  <h3 className="mt-1 font-display text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist-400">{s.text}</p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
