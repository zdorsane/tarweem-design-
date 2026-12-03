import { cn } from "@/lib/utils";

/** Discreet label shown on placeholder content so it is never mistaken for real work. */
export function SampleTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink-700 ring-1 ring-ink-900/10 backdrop-blur",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-coral-500" aria-hidden />
      Concept
    </span>
  );
}
