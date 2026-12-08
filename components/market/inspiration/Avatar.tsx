import { cn } from "@/lib/utils";

const COLORS = ["bg-brand-500", "bg-coral-500", "bg-sun-400", "bg-ink-800"];

/** Profile picture, or coloured initials when none is set. */
export function Avatar({ name, url, size = "md" }: { name: string; url: string | null; size?: "sm" | "md" | "xl" }) {
  const dims = size === "sm" ? "size-6 text-[0.6rem]" : size === "xl" ? "size-24 text-3xl" : "size-10 text-sm";
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" className={cn("shrink-0 rounded-full object-cover", dims)} />;
  }
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";
  const color = COLORS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORS.length];
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-full font-bold text-white", color, dims)}>
      {initials}
    </span>
  );
}
