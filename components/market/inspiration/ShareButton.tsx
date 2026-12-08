"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SocialIcon } from "@/components/ui/SocialIcon";

type Props = { path: string; title: string; image?: string; labels: { share: string; copyLink: string; copied: string } };

export function ShareButton({ path, title, image, labels }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const url = () => new URL(path, window.location.origin).toString();

  const onShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: url() });
        return;
      } catch {
        /* cancelled — fall back to the menu */
      }
    }
    setOpen((o) => !o);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(url());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const links = () => {
    const u = encodeURIComponent(url());
    const t = encodeURIComponent(title);
    return [
      { label: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, icon: <span className="text-xs font-black">W</span> },
      { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: <SocialIcon label="Facebook" className="size-4" /> },
      {
        label: "Pinterest",
        href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}${image ? `&media=${encodeURIComponent(image)}` : ""}`,
        icon: <span className="text-xs font-black">P</span>,
      },
    ];
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={onShare}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink-800 ring-1 ring-inset ring-mist-200 transition-colors hover:ring-ink-900"
      >
        <Share2 className="size-4" aria-hidden />
        {labels.share}
      </button>
      {open && (
        <div role="menu" className="absolute end-0 top-12 z-30 w-56 rounded-2xl bg-white p-2 shadow-[var(--shadow-lift)] ring-1 ring-mist-200">
          <button role="menuitem" type="button" onClick={copy} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-mist-100">
            {copied ? <Check className="size-4 text-brand-600" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
            {copied ? labels.copied : labels.copyLink}
          </button>
          {links().map((l) => (
            <a
              key={l.label}
              role="menuitem"
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-mist-100"
            >
              <span className="grid size-4 place-items-center">{l.icon}</span>
              {l.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
