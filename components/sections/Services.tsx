"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { services } from "@/lib/content";
import { cn, prefillContactSubject, showWorkCategory } from "@/lib/utils";
import { SectionHeading } from "../ui/SectionHeading";
import { RevealGroup, RevealItem, Reveal } from "../ui/Reveal";

const EASE = [0.16, 1, 0.3, 1] as const;

// Each service gets its own accent from the palette.
const ACCENTS = [
  { tile: "bg-brand-500", soft: "group-hover:bg-brand-100", glow: "rgb(19 173 182 / 0.55)", check: "text-brand-400", text: "text-brand-600", hoverTile: "group-hover:bg-brand-500" },
  { tile: "bg-coral-500", soft: "group-hover:bg-coral-100", glow: "rgb(255 107 87 / 0.5)", check: "text-coral-400", text: "text-coral-600", hoverTile: "group-hover:bg-coral-500" },
  { tile: "bg-sun-400", soft: "group-hover:bg-sun-200", glow: "rgb(255 209 102 / 0.45)", check: "text-sun-400", text: "text-sun-500", hoverTile: "group-hover:bg-sun-400" },
];
const accent = (i: number) => ACCENTS[i % ACCENTS.length];

function ServiceCta({ title, tone = "light" }: { title: string; tone?: "light" | "dark" }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <a
        href="#inspiration"
        onClick={() => showWorkCategory(title)}
        className={cn(
          "group/cta inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors",
          tone === "dark" ? "bg-white text-ink-950 hover:bg-sun-300" : "bg-ink-900 text-white hover:bg-coral-500 hover:text-ink-950",
        )}
      >
        See inspiration
        <ArrowRight className="size-4 transition-transform duration-500 ease-out-expo group-hover/cta:translate-x-1" aria-hidden />
      </a>
      <a
        href="#contact"
        onClick={() => prefillContactSubject(`Project enquiry — ${title}`)}
        className={cn(
          "group/cta inline-flex items-center gap-2 text-sm font-semibold transition-colors",
          tone === "dark" ? "text-brand-300 hover:text-white" : "text-brand-700 hover:text-ink-900",
        )}
      >
        Discuss this service
        <ArrowUpRight className="size-4 transition-transform duration-500 ease-out-expo group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" aria-hidden />
      </a>
    </div>
  );
}

export function Services() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduce = useReducedMotion();
  const current = services[index];
  const Icon = current.icon;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next: number | null = null;
    if (e.key in keys) next = (index + keys[e.key] + services.length) % services.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = services.length - 1;
    if (next === null) return;
    e.preventDefault();
    setIndex(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="services" aria-labelledby="services-title" className="section-y relative bg-mist-50">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            id="services-title"
            eyebrow="Services"
            title={
              <>
                What we <span className="accent-script">shape</span> for you.
              </>
            }
          />
          <Reveal delay={0.2} className="max-w-sm">
            <p className="text-mist-600">
              From the first sketch of a logo to the box on the shelf and the poster on the wall — one studio, one coherent visual language.
            </p>
          </Reveal>
        </div>

        {/* Desktop: interactive tabs */}
        <Reveal className="mt-16 hidden gap-6 lg:grid lg:grid-cols-12">
          <div role="tablist" aria-orientation="vertical" aria-label="Services" className="col-span-5 flex flex-col">
            {services.map((s, i) => {
              const selected = i === index;
              const TabIcon = s.icon;
              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`tab-${s.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${s.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setIndex(i)}
                  onMouseEnter={() => setIndex(i)}
                  onKeyDown={onKeyDown}
                  className="group relative flex items-center gap-5 border-b border-mist-200 py-6 pl-2 pr-4 text-left first:border-t"
                >
                  {selected && (
                    <motion.span
                      layoutId="service-indicator"
                      className="absolute inset-y-0 -left-2 -right-2 rounded-2xl bg-white shadow-[var(--shadow-soft)] ring-1 ring-mist-200"
                      transition={{ type: "spring", stiffness: 300, damping: 34 }}
                      aria-hidden
                    />
                  )}
                  <span className="relative font-display text-sm text-mist-400">0{i + 1}</span>
                  <span
                    className={cn(
                      "relative grid size-11 shrink-0 place-items-center rounded-xl transition-all duration-500 ease-out-expo",
                      selected ? `rotate-[-6deg] scale-110 ${accent(i).tile} text-ink-950` : `bg-mist-100 text-ink-700 ${accent(i).soft}`,
                    )}
                  >
                    <TabIcon className="size-5" aria-hidden />
                  </span>
                  <span
                    className={cn(
                      "relative font-display text-2xl font-semibold tracking-tight transition-colors duration-300",
                      selected ? "text-ink-900" : "text-mist-500 group-hover:text-ink-800",
                    )}
                  >
                    {s.title}
                  </span>
                  <ArrowUpRight
                    className={cn(
                      "relative ml-auto size-5 transition-all duration-500 ease-out-expo",
                      selected ? `translate-x-0 opacity-100 ${accent(i).text}` : "-translate-x-2 opacity-0",
                    )}
                    aria-hidden
                  />
                </button>
              );
            })}
          </div>

          <div className="col-span-7 col-start-6 pl-6">
            <div className="noise relative h-full min-h-[520px] overflow-hidden rounded-[2rem] bg-ink-900 text-white">
              <motion.div
                className="absolute inset-0"
                animate={{ background: `radial-gradient(circle at 85% 15%, ${accent(index).glow}, transparent 55%), radial-gradient(circle at 0% 100%, rgb(19 173 182 / 0.25), transparent 50%)` }}
                transition={{ duration: 0.8 }}
                aria-hidden
              />
              <div className="grid-lines-dark absolute inset-0" aria-hidden />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  role="tabpanel"
                  id={`panel-${current.id}`}
                  aria-labelledby={`tab-${current.id}`}
                  className="relative flex h-full flex-col p-10 xl:p-12"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16, filter: "blur(6px)" }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <div className="flex items-start justify-between">
                    <motion.span
                      className={`grid size-20 place-items-center rounded-3xl text-ink-950 shadow-[0_20px_50px_-15px_rgb(0_0_0/0.5)] ${accent(index).tile}`}
                      initial={reduce ? undefined : { scale: 0.6, rotate: -20 }}
                      animate={reduce ? undefined : { scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.05 }}
                    >
                      <Icon className="size-9" strokeWidth={1.6} aria-hidden />
                    </motion.span>
                    <span className="font-display text-[7rem] font-bold leading-none text-white/5">0{index + 1}</span>
                  </div>
                  <h3 className="display-md mt-auto pt-10 text-white">{current.title}</h3>
                  <p className="mt-4 max-w-lg text-lg leading-relaxed text-mist-300">{current.summary}</p>
                  <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3">
                    {current.deliverables.map((d) => (
                      <li key={d} className="flex items-center gap-3 text-sm text-mist-300">
                        <Check className={`size-4 shrink-0 ${accent(index).check}`} aria-hidden />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-10 border-t border-white/10 pt-6">
                    <ServiceCta title={current.title} tone="dark" />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>

        {/* Mobile & tablet: cards */}
        <RevealGroup className="mt-12 grid gap-4 sm:grid-cols-2 lg:hidden">
          {services.map((s, i) => {
            const CardIcon = s.icon;
            return (
              <RevealItem
                key={s.id}
                className="group relative flex flex-col overflow-hidden rounded-3xl bg-white p-7 ring-1 ring-mist-200 transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
              >
                <div className="flex items-center justify-between">
                  <span className={`grid size-12 place-items-center rounded-2xl bg-mist-100 text-ink-800 transition-all duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:text-ink-950 ${accent(i).hoverTile}`}>
                    <CardIcon className="size-5.5" aria-hidden />
                  </span>
                  <span className="font-display text-sm text-mist-400">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-ink-900">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-mist-600">{s.summary}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {s.deliverables.map((d) => (
                    <li key={d} className="rounded-full bg-mist-100 px-3 py-1 text-xs font-medium text-ink-700">
                      {d}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <ServiceCta title={s.title} />
                </div>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
