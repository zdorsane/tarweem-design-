export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Pre-fills the contact form subject (e.g. from a service CTA). */
export const SUBJECT_EVENT = "takween:subject";
export function prefillContactSubject(subject: string) {
  window.dispatchEvent(new CustomEvent<string>(SUBJECT_EVENT, { detail: subject }));
}
