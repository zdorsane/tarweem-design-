/** Shared validation for the contact form — used by the client and the API route. */

export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactPayload, string>>;

export const LIMITS = { name: 100, email: 200, subject: 150, message: 5000 } as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(input: Partial<Record<keyof ContactPayload, unknown>>): {
  data: ContactPayload;
  errors: ContactErrors;
} {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const data: ContactPayload = {
    name: str(input.name),
    email: str(input.email),
    subject: str(input.subject),
    message: str(input.message),
  };
  const errors: ContactErrors = {};

  if (data.name.length < 2) errors.name = "Please enter your name.";
  else if (data.name.length > LIMITS.name) errors.name = `Please keep your name under ${LIMITS.name} characters.`;

  if (!data.email) errors.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(data.email) || data.email.length > LIMITS.email) errors.email = "Please enter a valid email address.";

  if (data.subject.length < 3) errors.subject = "Please add a short subject.";
  else if (data.subject.length > LIMITS.subject) errors.subject = `Please keep the subject under ${LIMITS.subject} characters.`;

  if (data.message.length < 20) errors.message = "Please tell us a little more (at least 20 characters).";
  else if (data.message.length > LIMITS.message) errors.message = `Please keep your message under ${LIMITS.message} characters.`;

  return { data, errors };
}
