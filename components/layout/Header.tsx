"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Store } from "lucide-react";
import { marketplace, nav, site } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { Button } from "../ui/Button";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#top");
  const lastY = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  // Scroll state: solid background after hero starts, hide on fast scroll down.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 480 && y > lastY.current + 4);
      if (y < lastY.current - 4 || y < 480) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active link follows the section in view.
  useEffect(() => {
    const sections = nav.map((n) => document.querySelector(n.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Mobile menu: lock scroll, close on Escape, restore focus.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      toggleRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow,backdrop-filter] duration-500 ease-out-expo",
          scrolled && !open ? "bg-white/80 shadow-[0_1px_0_rgb(13_18_19/0.06)] backdrop-blur-xl" : "bg-transparent",
          hidden && !open && "-translate-y-full",
        )}
      >
        <div className={cn("container-x flex items-center justify-between transition-[height] duration-500 ease-out-expo", scrolled ? "h-[68px]" : "h-[84px]")}>
          <a href="#top" className="relative z-10 shrink-0" aria-label={`${site.name} — home`} onClick={() => setOpen(false)}>
            <Logo priority tone={open ? "light" : "dark"} />
          </a>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1 rounded-full bg-white/60 p-1.5 ring-1 ring-mist-200/80 backdrop-blur">
              {nav.map((item) => {
                const isActive = active === item.href;
                return (
                  <li key={item.href} className="relative">
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-ink-900"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        aria-hidden
                      />
                    )}
                    <a
                      href={item.href}
                      aria-current={isActive ? "location" : undefined}
                      className={cn(
                        "relative block rounded-full px-4.5 py-2 text-sm font-semibold transition-colors duration-300",
                        isActive ? "text-white" : "text-ink-700 hover:text-brand-700",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={marketplace.href}
              className="hidden h-11 items-center gap-2 rounded-full bg-white/70 px-5 text-sm font-bold text-ink-900 ring-1 ring-inset ring-ink-900/15 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink-900 hover:text-white md:inline-flex"
            >
              <Store className="size-4" aria-hidden />
              {marketplace.label}
            </a>
            <div className="hidden sm:block">
              <Button href="#contact" className="h-11 px-5.5 text-sm">
                Start a project
              </Button>
            </div>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className={cn(
                "relative z-10 grid size-11 place-items-center rounded-full transition-colors duration-300 lg:hidden",
                open ? "bg-white/10 text-white" : "bg-ink-900 text-white",
              )}
            >
              <span className="relative block h-3 w-5" aria-hidden>
                <span className={cn("absolute left-0 h-[2px] w-5 rounded bg-current transition-all duration-500 ease-out-expo", open ? "top-[5px] rotate-45" : "top-0")} />
                <span className={cn("absolute left-0 h-[2px] rounded bg-current transition-all duration-500 ease-out-expo", open ? "top-[5px] w-5 -rotate-45" : "top-[10px] w-3.5")} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink-950 pt-[100px] lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 42px) 42px)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at calc(100% - 42px) 42px)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 42px) 42px)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="pointer-events-none absolute -right-32 top-1/3 size-96 rounded-full bg-brand-500/20 blur-[100px]" aria-hidden />
            <nav aria-label="Mobile" className="container-x relative flex-1">
              <ul className="flex flex-col">
                {nav.map((item, i) => (
                  <motion.li
                    key={item.href}
                    className="border-b border-white/10"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: EASE }}
                  >
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline justify-between py-5 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl"
                    >
                      <span className="transition-colors group-hover:text-brand-300">{item.label}</span>
                      <span className="font-sans text-xs font-semibold tracking-[0.2em] text-mist-500">0{i + 1}</span>
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="container-x relative pb-10 pt-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button href="#contact" onClick={() => setOpen(false)} className="w-full sm:w-auto">
                  Start a project
                </Button>
                <a
                  href={marketplace.href}
                  className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full text-[0.95rem] font-bold text-white ring-1 ring-inset ring-white/30 transition-colors hover:bg-white hover:text-ink-950 sm:w-auto sm:px-7"
                >
                  <Store className="size-4.5" aria-hidden />
                  {marketplace.label}
                </a>
              </div>
              {site.contact.email && (
                <a href={`mailto:${site.contact.email}`} className="mt-6 block text-sm text-mist-400 hover:text-white">
                  {site.contact.email}
                </a>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
