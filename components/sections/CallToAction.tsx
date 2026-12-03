import { cta } from "@/lib/content";
import { Button } from "../ui/Button";
import { Reveal } from "../ui/Reveal";
import { Magnetic } from "../motion/Magnetic";

export function CallToAction() {
  return (
    <section aria-labelledby="cta-title" className="container-x py-10 md:py-16">
      <Reveal>
        <div className="noise relative isolate overflow-hidden rounded-[2.5rem] bg-coral-500 px-7 py-16 md:px-16 md:py-24">
          <div
            className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_90%_10%,var(--color-sun-300),transparent_40%),radial-gradient(circle_at_0%_100%,var(--color-coral-600),transparent_50%)]"
            aria-hidden
          />
          {/* Decorative shapes */}
          <svg viewBox="0 0 400 400" className="absolute -right-24 -top-24 -z-10 size-[26rem] animate-spin-slow opacity-40 md:size-[34rem]" aria-hidden>
            <circle cx="200" cy="200" r="190" fill="none" stroke="#082029" strokeDasharray="2 10" />
            <circle cx="200" cy="200" r="140" fill="none" stroke="#082029" />
            <circle cx="200" cy="60" r="10" fill="#082029" />
          </svg>
          <div className="absolute -bottom-16 left-[38%] -z-10 size-48 animate-float rounded-full border-[18px] border-brand-500/80" aria-hidden />
          <svg viewBox="0 0 60 60" className="absolute right-[18%] top-[18%] -z-10 hidden size-14 animate-wiggle text-ink-900 md:block" aria-hidden>
            <path d="M30 2l6.5 21.5L58 30l-21.5 6.5L30 58l-6.5-21.5L2 30l21.5-6.5z" fill="currentColor" />
          </svg>

          <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
            <div>
              <p className="font-script text-2xl font-bold text-ink-900/80 md:text-3xl">Let&apos;s talk</p>
              <h2 id="cta-title" className="mt-2 max-w-3xl text-balance font-display text-[clamp(2.4rem,6vw,5.2rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-ink-950">
                {cta.title}
              </h2>
            </div>
            <Magnetic className="shrink-0">
              <Button href={cta.button.href} variant="dark" className="h-16 px-9 text-base">
                {cta.button.label}
              </Button>
            </Magnetic>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
