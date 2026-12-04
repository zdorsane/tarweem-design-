"use client";

import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowUpRight, CheckCircle2, Clock, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { contact, site } from "@/lib/content";
import { LIMITS, validateContact, type ContactErrors, type ContactPayload } from "@/lib/contact-schema";
import { cn, SUBJECT_EVENT } from "@/lib/utils";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";
import { SocialIcon } from "../ui/SocialIcon";

type Status = { state: "idle" | "submitting" | "success" } | { state: "error"; message: string };

const EMPTY: ContactPayload = { name: "", email: "", subject: "", message: "" };

export function Contact() {
  const [values, setValues] = useState<ContactPayload>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactPayload, boolean>>>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    const onSubject = (e: Event) => {
      const subject = (e as CustomEvent<string>).detail;
      setValues((v) => ({ ...v, subject }));
      setStatus({ state: "idle" });
    };
    window.addEventListener(SUBJECT_EVENT, onSubject);
    return () => window.removeEventListener(SUBJECT_EVENT, onSubject);
  }, []);

  const update = (field: keyof ContactPayload, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (touched[field]) setErrors(validateContact(next).errors);
  };

  const blur = (field: keyof ContactPayload) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validateContact(values).errors);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status.state === "submitting") return;
    const { errors: errs } = validateContact(values);
    setErrors(errs);
    setTouched({ name: true, email: true, subject: true, message: true });
    if (Object.keys(errs).length > 0) {
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus({ state: "submitting" });
    const honeypot = (formRef.current?.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: honeypot, startedAt: startedAt.current }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; fields?: ContactErrors };
      if (!res.ok) {
        if (json.fields) setErrors(json.fields);
        setStatus({ state: "error", message: json.error ?? "Something went wrong. Please try again." });
        return;
      }
      setStatus({ state: "success" });
      setValues(EMPTY);
      setTouched({});
      setErrors({});
    } catch {
      setStatus({ state: "error", message: "Network error — please check your connection and try again." });
    }
  };

  const details = [
    site.contact.email && { icon: Mail, label: "Email", value: site.contact.email, href: `mailto:${site.contact.email}` },
    site.contact.phone && { icon: Phone, label: "Phone", value: site.contact.phone, href: `tel:${site.contact.phoneHref || site.contact.phone.replace(/\s/g, "")}` },
    site.contact.location && { icon: MapPin, label: "Studio", value: site.contact.location },
    site.contact.hours && { icon: Clock, label: "Hours", value: site.contact.hours },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <section id="contact" aria-labelledby="contact-title" className="section-y relative">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-5">
          <SectionHeading id="contact-title" eyebrow={contact.eyebrow} title={contact.title} intro={contact.text} />

          {details.length > 0 && (
            <Reveal delay={0.2}>
              <ul className="mt-12 space-y-3">
                {details.map(({ icon: Icon, label, value, href }) => {
                  const inner = (
                    <>
                      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 transition-colors duration-500 group-hover:bg-brand-500 group-hover:text-ink-950">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-mist-500">{label}</span>
                        <span className="mt-0.5 block text-base font-semibold text-ink-900 [overflow-wrap:anywhere] sm:text-lg">{value}</span>
                      </span>
                      {href && <ArrowUpRight className="ml-auto size-5 text-mist-400 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-700" aria-hidden />}
                    </>
                  );
                  return (
                    <li key={label}>
                      {href ? (
                        <a href={href} className="group flex items-center gap-4 rounded-3xl p-3 ring-1 ring-mist-200 transition-all duration-500 hover:ring-brand-400">
                          {inner}
                        </a>
                      ) : (
                        <div className="group flex items-center gap-4 rounded-3xl p-3 ring-1 ring-mist-200">{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          )}

          {site.socials.length > 0 && (
            <Reveal delay={0.3}>
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="Social media">
                {site.socials.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-ink-700 ring-1 ring-mist-200 transition-colors hover:bg-ink-900 hover:text-white">
                      <SocialIcon label={s.label} className="size-4" />
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>

        <Reveal delay={0.1} className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-[2rem] bg-mist-50 p-6 ring-1 ring-mist-200 sm:p-10">
            <AnimatePresence mode="wait" initial={false}>
              {status.state === "success" ? (
                <motion.div
                  key="success"
                  role="status"
                  className="flex min-h-[520px] flex-col items-center justify-center text-center"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="grid size-20 place-items-center rounded-full bg-brand-500 text-ink-950">
                    <CheckCircle2 className="size-9" aria-hidden />
                  </span>
                  <h3 className="display-md mt-8">Message sent.</h3>
                  <p className="mt-3 max-w-sm text-mist-600">Thank you for reaching out. We&apos;ll get back to you as soon as possible.</p>
                  <button type="button" onClick={() => setStatus({ state: "idle" })} className="mt-8 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline">
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  ref={formRef}
                  onSubmit={onSubmit}
                  noValidate
                  aria-describedby="form-note"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Name" name="name" autoComplete="name" value={values.name} error={touched.name ? errors.name : undefined} onChange={update} onBlur={blur} maxLength={LIMITS.name} />
                    <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" value={values.email} error={touched.email ? errors.email : undefined} onChange={update} onBlur={blur} maxLength={LIMITS.email} />
                    <Field className="sm:col-span-2" label="Subject" name="subject" value={values.subject} error={touched.subject ? errors.subject : undefined} onChange={update} onBlur={blur} maxLength={LIMITS.subject} />
                    <Field className="sm:col-span-2" label="Message" name="message" multiline value={values.message} error={touched.message ? errors.message : undefined} onChange={update} onBlur={blur} maxLength={LIMITS.message} />
                  </div>

                  {/* Honeypot — hidden from people and assistive tech */}
                  <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                    <label>
                      Website
                      <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
                    </label>
                  </div>

                  <AnimatePresence>
                    {status.state === "error" && (
                      <motion.p
                        role="alert"
                        className="mt-6 flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        <AlertCircle className="mt-0.5 size-4.5 shrink-0" aria-hidden />
                        {status.message}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <div className="mt-8 flex flex-col-reverse items-start justify-between gap-5 sm:flex-row sm:items-center">
                    <p id="form-note" className="text-xs text-mist-600">
                      All fields are required. We only use your details to reply to you.
                    </p>
                    <button
                      type="submit"
                      disabled={status.state === "submitting"}
                      className="group/btn inline-flex h-13 w-full items-center justify-center gap-2.5 rounded-full bg-ink-900 px-8 font-semibold text-white transition-all duration-500 ease-out-expo hover:-translate-y-0.5 hover:bg-brand-500 hover:text-ink-950 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-70 sm:w-auto"
                    >
                      {status.state === "submitting" ? (
                        <>
                          <Loader2 className="size-4.5 animate-spin" aria-hidden />
                          Sending…
                        </>
                      ) : (
                        <>
                          Send message
                          <ArrowUpRight className="size-4.5 transition-transform duration-500 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" aria-hidden />
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

type FieldProps = {
  label: string;
  name: keyof ContactPayload;
  value: string;
  error?: string;
  onChange: (name: keyof ContactPayload, value: string) => void;
  onBlur: (name: keyof ContactPayload) => void;
  type?: string;
  autoComplete?: string;
  inputMode?: "email" | "text";
  multiline?: boolean;
  maxLength?: number;
  className?: string;
};

function Field({ label, name, value, error, onChange, onBlur, type = "text", autoComplete, inputMode, multiline, maxLength, className }: FieldProps) {
  const id = `field-${name}`;
  const errId = `${id}-error`;
  const base = cn(
    "w-full rounded-2xl bg-white px-4.5 text-base text-ink-900 ring-1 ring-inset transition-all duration-300 placeholder:text-mist-400",
    "focus:outline-none focus:ring-2",
    error ? "ring-red-400 focus:ring-red-500" : "ring-mist-200 hover:ring-mist-300 focus:ring-brand-500",
  );
  const shared = {
    id,
    name,
    value,
    required: true,
    maxLength,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errId : undefined,
    onBlur: () => onBlur(name),
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-ink-800">
        {label}
      </label>
      {multiline ? (
        <textarea {...shared} rows={6} onChange={(e) => onChange(name, e.target.value)} className={cn(base, "resize-y py-3.5 leading-relaxed")} />
      ) : (
        <input {...shared} type={type} autoComplete={autoComplete} inputMode={inputMode} onChange={(e) => onChange(name, e.target.value)} className={cn(base, "h-13")} />
      )}
      <AnimatePresence>
        {error && (
          <motion.p id={errId} className="mt-2 flex items-center gap-1.5 text-sm text-red-700" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            <AlertCircle className="size-3.5 shrink-0" aria-hidden />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
