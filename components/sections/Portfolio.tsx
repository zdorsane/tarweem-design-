"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { marketplace, projects, workCategories, type Project } from "@/lib/content";
import { cn, prefillContactSubject, WORK_FILTER_EVENT } from "@/lib/utils";
import { ProjectCover } from "../ui/ProjectCover";
import { SampleTag } from "../ui/SampleTag";
import { Reveal, RevealGroup, RevealItem } from "../ui/Reveal";

const EASE = [0.16, 1, 0.3, 1] as const;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function Cover({ project, sizes }: { project: Project; sizes: string }) {
  return project.image ? (
    <Image src={project.image} alt={project.imageAlt ?? project.title} fill sizes={sizes} className="object-cover" />
  ) : (
    <ProjectCover variant={project.cover} />
  );
}

const ALL = "All";
const hasConcepts = projects.some((p) => p.placeholder);
const intro = hasConcepts
  ? "Logo & branding, packaging, print & advertising. Concept pieces are shown until real case studies are added."
  : "A selection of logo & branding, packaging, and print & advertising projects.";

type FilterProps = { filter: string; setFilter: (f: string) => void };

export function Portfolio() {
  const [selected, setSelected] = useState<Project | null>(null);
  const [filter, setFilter] = useState(ALL);
  const visible = filter === ALL ? projects : projects.filter((p) => p.category === filter);

  // Services → "See inspiration" opens the matching category
  useEffect(() => {
    const on = (e: Event) => setFilter((e as CustomEvent<string>).detail);
    window.addEventListener(WORK_FILTER_EVENT, on);
    return () => window.removeEventListener(WORK_FILTER_EVENT, on);
  }, []);

  return (
    <section id="inspiration" aria-labelledby="inspiration-title" className="relative bg-mist-50">
      <HorizontalGallery items={visible} filter={filter} setFilter={setFilter} onOpen={setSelected} />
      <MobileGallery items={visible} filter={filter} setFilter={setFilter} onOpen={setSelected} />
      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

function Filters({ filter, setFilter, layoutId }: FilterProps & { layoutId: string }) {
  const cats = [ALL, ...workCategories];
  return (
    <div role="group" aria-label="Filter projects by category" className="mt-8 flex flex-wrap gap-2">
      {cats.map((c) => {
        const active = c === filter;
        const count = c === ALL ? projects.length : projects.filter((p) => p.category === c).length;
        return (
          <button
            key={c}
            type="button"
            aria-pressed={active}
            onClick={() => setFilter(c)}
            className={cn(
              "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300",
              active ? "text-white" : "bg-white text-ink-700 ring-1 ring-inset ring-mist-200 hover:ring-ink-900",
            )}
          >
            {active && (
              <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-ink-900" transition={{ type: "spring", stiffness: 380, damping: 32 }} aria-hidden />
            )}
            <span className="relative">
              {c}
              <sup className={cn("ml-1 font-script text-xs", active ? "text-sun-300" : "text-coral-500")}>{count}</sup>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Heading({ className, withId, filter, setFilter, layoutId }: { className?: string; withId?: boolean; layoutId: string } & FilterProps) {
  return (
    <div className={className}>
      <p className="eyebrow flex items-center gap-3 text-coral-600">
        <span className="h-px w-8 bg-current" aria-hidden />
        Inspiration
      </p>
      <h2 id={withId ? "inspiration-title" : undefined} className="display-lg mt-5 text-balance text-ink-900">
        Projects that take <span className="accent-script">shape</span>.
      </h2>
      <p className="lead mt-6 max-w-md text-pretty">{intro}</p>
      <Filters filter={filter} setFilter={setFilter} layoutId={layoutId} />
      <a
        href={marketplace.href}
        className="group mt-6 inline-flex items-center gap-2 rounded-full bg-coral-500 px-5 py-3 text-sm font-bold text-ink-950 shadow-[0_12px_30px_-12px_rgb(255_107_87/0.8)] transition-all hover:-translate-y-0.5 hover:bg-sun-400"
      >
        Explore the designer community
        <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </a>
    </div>
  );
}

/* ---------------- Desktop: pinned horizontal scroll ---------------- */
function HorizontalGallery({ items, filter, setFilter, onOpen }: { items: Project[]; onOpen: (p: Project) => void } & FilterProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const reduce = useReducedMotion();

  useIsoLayoutEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  const x = useTransform(reduce ? scrollYProgress : smooth, [0, 1], [0, -distance]);

  return (
    <div ref={sectionRef} className="relative hidden lg:block" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="pointer-events-none absolute -left-40 top-10 size-[32rem] rounded-full bg-coral-200/40 blur-[120px]" aria-hidden />
        <div className="pointer-events-none absolute -right-40 bottom-0 size-[28rem] rounded-full bg-brand-200/50 blur-[120px]" aria-hidden />
        <motion.div ref={trackRef} style={{ x }} className="relative flex w-max items-center gap-8 pl-[max(3rem,calc((100vw-1320px)/2+3rem))] pr-[8vw]">
          <Heading withId layoutId="filter-desktop" filter={filter} setFilter={setFilter} className="w-[32vw] max-w-[460px] shrink-0 pr-6" />
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((p, i) => (
              <motion.div
                key={p.id}
                layout={!reduce}
                className="shrink-0"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                <ProjectCard project={p} index={projects.indexOf(p)} onOpen={() => onOpen(p)} className="w-[44vw] max-w-[680px]" tall={i % 2 === 0} />
              </motion.div>
            ))}
          </AnimatePresence>
          <EndCard />
        </motion.div>
        <div className="container-x relative mt-10 flex items-center gap-6">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-mist-600">Scroll</span>
          <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-mist-200">
            <motion.div style={{ scaleX: scrollYProgress }} className="absolute inset-0 origin-left rounded-full bg-[image:var(--gradient-sunset)]" />
          </div>
          <span className="font-display text-sm font-bold text-ink-900">0{items.length}</span>
        </div>
      </div>
    </div>
  );
}

function EndCard() {
  return (
    <a
      href="#contact"
      data-cursor="view"
      className="group relative grid h-[62vh] w-[30vw] max-w-[440px] shrink-0 place-items-center overflow-hidden rounded-[2rem] bg-ink-900 p-10 text-center text-white"
    >
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(255_107_87/0.5),transparent_50%),radial-gradient(circle_at_80%_90%,rgb(19_173_182/0.6),transparent_50%)] transition-transform duration-700 ease-out-expo group-hover:scale-125"
        aria-hidden
      />
      <div className="relative">
        <p className="font-script text-4xl font-bold text-sun-300">Your project</p>
        <p className="display-md mt-2">could be next.</p>
        <span className="mx-auto mt-8 grid size-16 place-items-center rounded-full bg-coral-500 text-ink-950 transition-transform duration-500 ease-out-expo group-hover:rotate-45 group-hover:scale-110">
          <ArrowUpRight className="size-6" aria-hidden />
        </span>
      </div>
    </a>
  );
}

/* ---------------- Mobile / tablet: stacked cards ---------------- */
function MobileGallery({ items, filter, setFilter, onOpen }: { items: Project[]; onOpen: (p: Project) => void } & FilterProps) {
  return (
    <div className="section-y lg:hidden">
      <div className="container-x">
        <Reveal>
          <Heading withId layoutId="filter-mobile" filter={filter} setFilter={setFilter} />
        </Reveal>
        <RevealGroup key={filter} className="mt-12 grid gap-8 md:grid-cols-2">
          {items.map((p) => (
            <RevealItem key={p.id}>
              <ProjectCard project={p} index={projects.indexOf(p)} onOpen={() => onOpen(p)} />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </div>
  );
}

/* ---------------- Card ---------------- */
function ProjectCard({ project, index, onOpen, className, tall }: { project: Project; index: number; onOpen: () => void; className?: string; tall?: boolean }) {
  const reduce = useReducedMotion();
  const frame = className ? (tall ? "h-[62vh]" : "h-[52vh]") : "aspect-[4/3]";
  return (
    <button type="button" onClick={onOpen} aria-haspopup="dialog" data-cursor="view" className={`group block text-left ${className ?? "w-full"}`}>
      <div className={`relative overflow-hidden rounded-[2rem] ring-1 ring-inset ring-ink-900/5 ${frame}`}>
        <motion.div
          className="absolute inset-0 z-10 bg-mist-200"
          initial={reduce ? { opacity: 0 } : { scaleX: 1 }}
          whileInView={reduce ? { opacity: 0 } : { scaleX: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
          style={{ originX: 1 }}
          aria-hidden
        />
        <div className="absolute inset-0 transition-transform duration-[1.4s] ease-out-expo group-hover:rotate-[0.6deg] group-hover:scale-[1.07]">
          <Cover project={project} sizes="(min-width: 1024px) 44vw, (min-width: 768px) 50vw, 100vw" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/75 via-ink-950/0 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
        {project.placeholder && <SampleTag className="absolute left-5 top-5 z-20" />}
        <p className="absolute bottom-6 left-6 z-20 translate-y-4 text-sm font-semibold text-white opacity-0 transition-all duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100">
          View details →
        </p>
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4 px-1">
        <h3 className="font-display text-xl font-bold tracking-tight text-ink-900 transition-colors group-hover:text-coral-600 md:text-2xl">
          <span className="mr-2 font-script text-base text-coral-500">0{index + 1}</span>
          {project.title}
        </h3>
        <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-mist-600 ring-1 ring-mist-200">{project.category}</span>
      </div>
    </button>
  );
}

/* ---------------- Dialog ---------------- */
function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<Project | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (project) {
      setShown(project);
      if (!d.open) d.showModal();
      document.body.style.overflow = "hidden";
    } else if (d.open) {
      d.close();
    }
  }, [project]);

  const handleClose = () => {
    document.body.style.overflow = "";
    onClose();
  };

  return (
    <dialog
      ref={ref}
      onClose={handleClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="project-dialog-title"
      className="project-dialog m-auto w-[min(980px,calc(100vw-2rem))] max-w-none overflow-hidden rounded-[2rem] bg-white p-0 text-ink-900 shadow-2xl backdrop:bg-ink-950/70 backdrop:backdrop-blur-sm"
    >
      {shown && (
        <div className="grid max-h-[calc(100svh-2rem)] overflow-y-auto md:grid-cols-2">
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[500px]">
            <Cover project={shown} sizes="(min-width: 768px) 490px, 100vw" />
            {shown.placeholder && <SampleTag className="absolute left-5 top-5" />}
          </div>
          <motion.div
            key={shown.id}
            className="flex flex-col p-8 md:p-10"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="eyebrow text-coral-600">{shown.category}</p>
              <button
                type="button"
                onClick={() => ref.current?.close()}
                className="-mr-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-full bg-mist-100 text-ink-900 transition-all duration-300 hover:rotate-90 hover:bg-ink-900 hover:text-white"
                aria-label="Close project details"
              >
                <X className="size-4.5" aria-hidden />
              </button>
            </div>
            <h3 id="project-dialog-title" className="display-md mt-4">
              {shown.title}
            </h3>
            <p className="mt-5 leading-relaxed text-mist-600">{shown.description}</p>
            {shown.year && (
              <dl className="mt-8 border-t border-mist-200 pt-6 text-sm">
                <dt className="text-mist-500">Year</dt>
                <dd className="mt-1 font-semibold">{shown.year}</dd>
              </dl>
            )}
            <div className="mt-auto pt-10">
              <a
                href="#contact"
                onClick={() => {
                  prefillContactSubject(`Project enquiry — ${shown.category}`);
                  ref.current?.close();
                }}
                className="group/btn inline-flex h-12 items-center gap-2 rounded-full bg-coral-500 px-6 text-sm font-bold text-ink-950 transition-all duration-500 ease-out-expo hover:-translate-y-0.5 hover:bg-coral-400"
              >
                Start a similar project
                <ArrowUpRight className="size-4 transition-transform duration-500 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" aria-hidden />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </dialog>
  );
}
