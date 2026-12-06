import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { marketplace, nav, services, site } from "@/lib/content";
import { Logo } from "./Logo";
import { VelocityMarquee } from "../motion/VelocityMarquee";
import { SocialIcon } from "../ui/SocialIcon";

export function Footer() {
  const year = new Date().getFullYear();
  const { email, phone, phoneHref, location } = site.contact;

  const contactRows = [
    phone && { icon: <Phone className="size-4.5" aria-hidden />, label: "Phone", value: phone, href: `tel:${phoneHref || phone.replace(/\s/g, "")}` },
    email && { icon: <Mail className="size-4.5" aria-hidden />, label: "Email", value: email, href: `mailto:${email}` },
    ...site.socials.map((s) => ({ icon: <SocialIcon label={s.label} className="size-4.5" />, label: s.label, value: site.name, href: s.href, external: true })),
    location && { icon: <MapPin className="size-4.5" aria-hidden />, label: "Studio", value: location },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: string; href?: string; external?: boolean }[];

  return (
    <footer className="noise relative isolate mt-10 overflow-hidden bg-ink-950 text-white">
      <div className="pointer-events-none absolute -right-40 top-40 -z-10 size-[34rem] rounded-full bg-brand-500/20 blur-[140px]" aria-hidden />
      <div className="pointer-events-none absolute -left-40 bottom-0 -z-10 size-[28rem] rounded-full bg-coral-500/15 blur-[140px]" aria-hidden />

      <VelocityMarquee tone="dark" baseVelocity={2} items={["Let's create", "Takween Design", "Bold ideas", "Made with care"]} className="border-b border-white/10 py-10" />

      <div className="container-x pb-10 pt-16 md:pt-20">
        <div className="grid gap-14 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm leading-relaxed text-mist-400">{site.description}</p>
            {site.socials.length > 0 && (
              <ul className="mt-8 flex gap-3" aria-label="Social media">
                {site.socials.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${site.name} on ${s.label}`}
                      className="grid size-11 place-items-center rounded-full text-white ring-1 ring-white/20 transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:bg-coral-500 hover:text-ink-950 hover:ring-coral-500"
                    >
                      <SocialIcon label={s.label} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-label="Footer" className="md:col-span-2 md:col-start-5">
            <h2 className="eyebrow text-mist-400">Studio</h2>
            <ul className="mt-5 space-y-3">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="text-mist-300 transition-colors hover:text-coral-300">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={marketplace.href} className="font-semibold text-sun-300 transition-colors hover:text-coral-300">
                  {marketplace.label}
                </a>
              </li>
            </ul>
          </nav>

          <div className="md:col-span-2">
            <h2 className="eyebrow text-mist-400">Services</h2>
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

          <div className="min-w-0 md:col-span-4">
            <h2 className="eyebrow text-mist-400">Contact</h2>
            <ul className="mt-5 space-y-3">
              {contactRows.map((row) => {
                const inner = (
                  <>
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/5 text-brand-300 ring-1 ring-white/10 transition-colors duration-500 group-hover:bg-coral-500 group-hover:text-ink-950 group-hover:ring-coral-500">
                      {row.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.7rem] font-bold uppercase tracking-[0.18em] text-mist-500">{row.label}</span>
                      <span className="block font-semibold text-white [overflow-wrap:anywhere]">{row.value}</span>
                    </span>
                    {row.href && (
                      <ArrowUpRight className="ml-auto size-4 shrink-0 text-mist-500 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral-300" aria-hidden />
                    )}
                  </>
                );
                return (
                  <li key={row.label}>
                    {row.href ? (
                      <a
                        href={row.href}
                        {...(row.external && { target: "_blank", rel: "noopener noreferrer" })}
                        className="group flex items-center gap-3 rounded-2xl p-1.5 pr-3 transition-colors hover:bg-white/5"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="group flex items-center gap-3 p-1.5">{inner}</div>
                    )}
                  </li>
                );
              })}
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
