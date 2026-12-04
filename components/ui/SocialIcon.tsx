/** Brand icons for social profiles (inline SVG — lucide no longer ships brand marks). */
export function SocialIcon({ label, className = "size-5" }: { label: string; className?: string }) {
  switch (label) {
    case "Instagram":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "Facebook":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
          <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z" />
        </svg>
      );
    case "Behance":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
          <path d="M8.2 11.4c.9-.4 1.4-1.1 1.4-2.1C9.6 7.4 8.2 6.5 6.3 6.5H2v11h4.5c2 0 3.8-1 3.8-3.2 0-1.4-.7-2.5-2.1-2.9ZM4.3 8.4h1.8c.7 0 1.4.2 1.4 1s-.5 1.1-1.2 1.1h-2V8.4Zm2.1 7.2H4.3v-2.9h2.2c.9 0 1.5.4 1.5 1.4s-.7 1.5-1.6 1.5ZM15 7.3h5V8.6h-5V7.3Zm5.9 6.7c0-2.4-1.4-4.3-3.9-4.3-2.4 0-4.1 1.8-4.1 4.2 0 2.5 1.6 4.2 4.1 4.2 1.9 0 3.1-.9 3.7-2.7h-1.9c-.2.7-1 1-1.7 1-1.2 0-1.9-.7-1.9-1.9h5.7v-.5Zm-5.6-.9c.1-1 .7-1.7 1.7-1.7s1.6.6 1.7 1.7h-3.4Z" />
        </svg>
      );
    case "LinkedIn":
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
          <path d="M6.5 8.6H3.4V20h3.1V8.6ZM5 3.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM20.6 13.4c0-3-1.6-5-4.3-5-1.4 0-2.4.8-2.8 1.5V8.6h-3V20h3.1v-6c0-1.5.5-2.7 2-2.7 1.4 0 1.9 1.1 1.9 2.7v6h3.1v-6.6Z" />
        </svg>
      );
  }
}
