import { useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Primitives of the Companion replica. Sizes are the real app's points: the
 * whole screen is laid out on a 402 × 874 canvas (iPhone 17 Pro) and scaled
 * to the phone frame, so type and spacing stay true to the product.
 */

/** The app's info blue has no site token; it is scoped to the replica canvas. */
export const INFO_TEXT = "text-companion-info";
export const INFO_BG = "bg-companion-info/10";
export const INFO_BORDER = "border-companion-info/30";

export const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-companion-fg/70 focus-visible:ring-offset-2 focus-visible:ring-offset-companion-bg";

export function fmt(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}

/** White pill with the travelling arrow cut out (brand mark N-a1). */
export function BrandMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 372 84" className={className} aria-hidden="true">
      <defs>
        <mask id={`cut-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="372" height="84">
          <rect width="372" height="84" fill="#fff" />
          <polyline points="168,-24 234,42 168,108" fill="none" stroke="#000" strokeWidth="28" />
        </mask>
      </defs>
      <rect width="372" height="84" rx="42" className="fill-companion-fg" mask={`url(#cut-${id})`} />
    </svg>
  );
}

/** A control shorter than 44 pt still takes touches over a 44-pt band, like the app's hit slop. */
const TOUCH =
  "relative after:absolute after:inset-x-0 after:top-1/2 after:h-[44px] after:-translate-y-1/2 after:content-['']";

type TapProps = ButtonHTMLAttributes<HTMLButtonElement> & { tap?: string };

/** A button the autoplay finger can find (`data-tap`). */
export function Tap({ tap, className, type = "button", ...rest }: TapProps) {
  return <button type={type} data-tap={tap} className={cn(TOUCH, FOCUS, className)} {...rest} />;
}

export function PrimaryButton({ className, ...rest }: TapProps) {
  return (
    <Tap
      className={cn(
        "flex h-[50px] w-full items-center justify-center rounded-full bg-companion-primary text-[17px] font-medium text-companion-on-primary transition-transform active:scale-[0.98]",
        className,
      )}
      {...rest}
    />
  );
}

export function OutlineButton({ className, ...rest }: TapProps) {
  return (
    <Tap
      className={cn(
        "flex h-[46px] w-full items-center justify-center rounded-full border border-companion-border text-[16px] text-companion-fg transition-colors hover:bg-companion-fg/5",
        className,
      )}
      {...rest}
    />
  );
}

/**
 * The round floating button's glyph: a hamburger that folds into the back
 * chevron as Back is swiped (`progress` 0 → 1). The top and bottom bars pivot
 * on their left ends to meet at the chevron's tip; the middle bar fades.
 */
export function MenuGlyph({ progress, animate }: { progress: number; animate: boolean }) {
  const p = Math.min(1, Math.max(0, progress));
  const bar = cn("[transform-box:view-box]", animate && "transition-[transform,opacity] [transition-duration:420ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none");
  const arm = (dir: 1 | -1) => ({
    transformOrigin: `4px ${dir === 1 ? 6.5 : 17.5}px`,
    transform: `translate(${p * 4}px, ${dir * p * 5.5}px) rotate(${-dir * p * 45}deg) scaleX(${1 - p * 0.34})`,
  });
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none">
        <line x1="4" y1="6.5" x2="20" y2="6.5" className={bar} style={arm(1)} />
        <line x1="4" y1="12" x2="20" y2="12" className={bar} style={{ opacity: 1 - p }} />
        <line x1="4" y1="17.5" x2="20" y2="17.5" className={bar} style={arm(-1)} />
      </g>
    </svg>
  );
}

export function Badge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-companion-danger px-1 text-[12px] font-medium tabular-nums text-companion-on-primary",
        className,
      )}
    >
      {count}
    </span>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <h4 className={cn("text-[13px] font-semibold text-companion-muted", className)}>{children}</h4>;
}

export function StatusChip({ tone, children }: { tone: "info" | "success" | "danger" | "muted"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-[24px] shrink-0 items-center rounded-full px-[10px] text-[13px] font-semibold",
        tone === "info" && cn(INFO_BG, INFO_TEXT),
        tone === "success" && "bg-companion-success/15 text-companion-success",
        tone === "danger" && "bg-companion-danger/15 text-companion-danger",
        tone === "muted" && "bg-companion-surface-alt text-companion-muted",
      )}
    >
      {children}
    </span>
  );
}

/** Segmented control (Specs | Rails, Summary | Log). */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex rounded-[12px] bg-companion-surface-alt p-[2px]">
      {options.map((o) => (
        <Tap
          key={o.id}
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "h-[32px] flex-1 rounded-[10px] text-[15px] transition-colors duration-200",
            value === o.id ? "bg-companion-fg/25 text-companion-fg" : "text-companion-fg/80",
          )}
        >
          {o.label}
        </Tap>
      ))}
    </div>
  );
}
