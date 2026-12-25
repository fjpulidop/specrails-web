import { SpecrailsLogo } from "@/components/SpecrailsLogo";
import { cn } from "@/lib/utils";

/** A poster of the Learn series, drawn with the brand mark; the featured one animates its arrow. */
export function EpisodePoster({ entry, featured }: { entry: { episode: number }; featured?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-surface-0">
      <div className="hero-glow absolute inset-0 opacity-90" aria-hidden="true" />
      {/* the featured one leaves room under it for the button that plays it */}
      <div className={cn("absolute inset-x-0 top-0 flex flex-col items-center justify-center gap-4", featured ? "h-[84%]" : "h-full")}>
        <SpecrailsLogo height={featured ? 48 : 28} animated={featured} />
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
          EP.{String(entry.episode).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
