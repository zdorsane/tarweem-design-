import { about } from "@/lib/content";
import { Reveal, RevealGroup, RevealItem } from "../ui/Reveal";
import { ScrollText } from "../motion/ScrollText";

const accents = [
  { bar: "bg-coral-500", num: "text-coral-600", tint: "hover:bg-coral-100/60" },
  { bar: "bg-sun-400", num: "text-sun-500", tint: "hover:bg-sun-200/50" },
];
const dots = ["group-hover:bg-brand-500", "group-hover:bg-coral-500", "group-hover:bg-sun-400", "group-hover:bg-ink-900"];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-y relative">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Typographic visual */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <p className="eyebrow flex items-center gap-3 text-coral-600">
                  <span className="h-px w-8 bg-current" aria-hidden />
                  {about.eyebrow}
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <figure className="noise relative mt-8 overflow-hidden rounded-[2rem] bg-ink-900 px-8 pb-8 pt-14 text-white">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgb(48_195_204/0.5),transparent_55%),radial-gradient(circle_at_10%_100%,rgb(255_107_87/0.45),transparent_50%)]" aria-hidden />
                  <svg viewBox="0 0 60 60" className="absolute right-6 top-6 size-10 animate-spin-slow text-sun-400" aria-hidden>
                    <path d="M30 2l6.5 21.5L58 30l-21.5 6.5L30 58l-6.5-21.5L2 30l21.5-6.5z" fill="currentColor" />
                  </svg>
                  <div className="grid-lines-dark absolute inset-0 [background-size:48px_48px]" aria-hidden />
                  <p lang="ar" dir="rtl" className="relative text-center font-arabic text-[clamp(5rem,13vw,9rem)] font-semibold leading-none text-brand-300">
                    تكوين
                  </p>
                  <div className="relative mt-10 flex items-center gap-4">
                    <span className="h-px flex-1 bg-white/15" aria-hidden />
                    <span className="font-display text-sm font-semibold tracking-[0.3em] text-white/70">TAKWEEN</span>
                    <span className="h-px flex-1 bg-white/15" aria-hidden />
                  </div>
                  <figcaption className="relative mt-6 text-center text-sm leading-relaxed text-mist-400">{about.meaning}</figcaption>
                </figure>
              </Reveal>
            </div>
          </div>

          {/* Narrative */}
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <h2 id="about-title" className="display-lg text-balance text-ink-900">
                {about.title}
              </h2>
            </Reveal>
            <ScrollText text={about.intro} className="mt-8 text-xl font-semibold leading-relaxed text-ink-900 md:text-[1.7rem] md:leading-[1.5]" />

            <RevealGroup className="mt-14 grid gap-4 sm:grid-cols-2">
              {[about.mission, about.vision].map((block, i) => (
                <RevealItem
                  key={block.title}
                  className={`group relative overflow-hidden rounded-3xl bg-mist-50 p-7 ring-1 ring-mist-200 transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] ${accents[i].tint}`}
                >
                  <span
                    className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 transition-transform duration-700 ease-out-expo group-hover:scale-x-100 ${accents[i].bar}`}
                    aria-hidden
                  />
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold text-ink-900">{block.title}</h3>
                    <span className={`font-script text-lg font-bold ${accents[i].num}`}>0{i + 1}</span>
                  </div>
                  <p className="mt-4 text-pretty leading-relaxed text-mist-600">{block.text}</p>
                </RevealItem>
              ))}
            </RevealGroup>

            <div className="mt-16">
              <Reveal>
                <h3 className="eyebrow text-mist-600">Our values</h3>
              </Reveal>
              <RevealGroup as="ul" className="mt-6 border-t border-mist-200">
                {about.values.map((v, i) => (
                  <RevealItem as="li" key={v.title} className="group border-b border-mist-200">
                    <div className="flex flex-col gap-1 py-6 transition-transform duration-500 ease-out-expo group-hover:translate-x-2 sm:flex-row sm:items-baseline sm:gap-8">
                      <span className="flex items-center gap-3 font-display text-2xl font-semibold tracking-tight text-ink-900 sm:w-56 sm:shrink-0">
                        <span className={`size-2.5 rounded-full bg-mist-300 transition-all duration-500 group-hover:scale-150 ${dots[i % 4]}`} aria-hidden />
                        {v.title}
                      </span>
                      <span className="pl-5 text-mist-600 sm:pl-0">{v.text}</span>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
