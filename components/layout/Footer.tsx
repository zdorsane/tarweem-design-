import { ArrowUp } from "lucide-react";
import { nav, services, site } from "@/lib/content";
import { Logo } from "./Logo";
import { VelocityMarquee } from "../motion/VelocityMarquee";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="noise relative isolate mt-10 overflow-hidden bg-ink-950 text-white">
      <div className="pointer-events-none absolute -right-40 top-40 -z-10 size-[34rem] rounded-full bg-brand-500/20 blur-[140px]" aria-hidden />
      <div className="pointer-events-none absolute -left-40 bottom-0 -z-10 size-[28rem] rounded-full bg-coral-500/15 blur-[140px]" aria-hidden />

      <VelocityMarquee tone="dark" baseVelocity={2} items={["Let's create", "Takween Design", "Bold ideas", "Made with care"]} className="border-b border-white/10 py-10" />

      <div className="container-x pb-10 pt-16 md:pt-20">
        <div className="grid gap-14 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm leading-relaxed text-mist-400">{site.description}</p>
            {site.contact.email && (
              <a href={`mailto:${site.contact.email}`} className="mt-8 inline-block font-display text-2xl font-semibold tracking-tight text-white decoration-coral-400 decoration-2 underline-offset-8 transition-colors hover:text-sun-300 hover:underline md:text-3xl">
                {site.contact.email}
              </a>
            )}
          </div>

          <nav aria-label="Footer" className="md:col-span-2 md:col-start-7">
            <h2 className="eyebrow text-mist-500">Studio</h2>
            <ul className="mt-5 space-y-3">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="text-mist-300 transition-colors hover:text-coral-300">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <h2 className="eyebrow text-mist-500">Services</h2>
            <ul className="mt-5 space-y-3">
              {services.map((s) => (
                <li key={s.id}>
                  <a href="#services" className="text-mist-300 transition-colors hover:text-coral-300">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="eyebrow text-mist-500">Contact</h2>
            <ul className="mt-5 space-y-3 text-mist-300">
              {site.contact.phone && (
                <li>
                  <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-coral-300">
                    {site.contact.phone}
                  </a>
                </li>
              )}
              {site.contact.location && <li>{site.contact.location}</li>}
              {site.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-coral-300">
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#contact" className="transition-colors hover:text-coral-300">
                  Contact form
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col-reverse items-start justify-between gap-6 border-t border-white/10 pt-8 text-sm text-mist-500 sm:flex-row sm:items-center">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <a href="#top" className="group inline-flex items-center gap-3 font-semibold text-mist-300 transition-colors hover:text-white">
            Back to top
            <span className="grid size-9 place-items-center rounded-full ring-1 ring-white/20 transition-all duration-500 group-hover:-translate-y-1 group-hover:bg-brand-500 group-hover:text-ink-950 group-hover:ring-brand-500">
              <ArrowUp className="size-4" aria-hidden />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
