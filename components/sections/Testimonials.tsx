import { testimonials } from "@/lib/content";
import { SectionHeading } from "../ui/SectionHeading";
import { RevealGroup, RevealItem } from "../ui/Reveal";

/**
 * Renders only when authentic testimonials exist in lib/content.ts.
 * Nothing is published while the list is empty.
 */
export function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="section-y bg-mist-50">
      <div className="container-x">
        <SectionHeading id="testimonials-title" eyebrow="Testimonials" title="In our clients' words." />
        <RevealGroup className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <RevealItem key={t.name} className="h-full">
              <figure className="flex h-full flex-col rounded-3xl bg-white p-8 ring-1 ring-mist-200">
              <span className="font-display text-6xl leading-none text-brand-400" aria-hidden>
                &ldquo;
              </span>
              <blockquote className="mt-2 flex-1 text-lg leading-relaxed text-ink-800">{t.quote}</blockquote>
              <figcaption className="mt-8 border-t border-mist-200 pt-5">
                <p className="font-semibold text-ink-900">{t.name}</p>
                {(t.role || t.company) && <p className="text-sm text-mist-500">{[t.role, t.company].filter(Boolean).join(", ")}</p>}
              </figcaption>
              </figure>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
