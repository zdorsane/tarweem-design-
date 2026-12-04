export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Pre-fills the contact form subject (e.g. from a service CTA). */
export const SUBJECT_EVENT = "takween:subject";
export function prefillContactSubject(subject: string) {
  window.dispatchEvent(new CustomEvent<string>(SUBJECT_EVENT, { detail: subject }));
}

/** Opens the portfolio on a given category (e.g. from a service CTA). */
export const WORK_FILTER_EVENT = "takween:work-filter";
export function showWorkCategory(category: string) {
  window.dispatchEvent(new CustomEvent<string>(WORK_FILTER_EVENT, { detail: category }));
}
