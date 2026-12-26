import { Cloud, FileText, Laptop, Link2, LockKeyhole, MessageSquare, Monitor, Smartphone, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SpecrailsLogo } from "@/components/SpecrailsLogo";
import { CLOUD_COPY } from "@/lib/cloud-copy";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * What the cloud is, in one picture: the same three pieces of work, readable on
 * the computer where they are done, unreadable on the way, and readable again on
 * the other computer and the phone. A row is a rail across all of them, with the
 * mark running along it. Only transforms and opacities move, and with reduced
 * motion the marks wait halfway. They run three times when it comes in sight and
 * rest: a page that nobody touches has nothing to paint.
 */

/** A Spec, a mission and a chain, in the order of `figure.rows`. */
const KINDS: LucideIcon[] = [FileText, MessageSquare, Link2];
/** How each one looks without its key. */
const SEALED = ["k7Qe 0xVb 3mRt 9fA2", "Jw81 zc4P uT6d Hh0s", "e5Nk Yp9g 2LqC o7Xa"];
/** What each one is waiting for is said in colour too: being built, waiting for the person, neither. */
const STATES = ["bg-accent-success", "bg-accent-warning", "bg-rail"];

/** When the mark of each row leaves: first stretch, and second. The mission's goes the other way: somebody answers it over there. */
const LEAVES = [
  ["[--at:200ms]", "[--at:1500ms]"],
  ["[--at:4200ms]", "[--at:2900ms]"],
  ["[--at:5500ms]", "[--at:6800ms]"],
];
const SEALS = ["[--at:1500ms]", "[--at:4200ms]", "[--at:6800ms]"];

function Rail({ leaves, className }: { leaves: string; className?: string }) {
  return (
    <span className={cn("relative block overflow-hidden", className)}>
      <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
      <span className={cn("absolute inset-0 flex items-center justify-center motion-safe:group-data-[running]:animate-[rail-run_8s_linear_var(--at)_3_both]", leaves)}>
        <SpecrailsLogo height={7} />
      </span>
    </span>
  );
}

/** One stretch between two places: a rail for each row, or a single one down on a phone. */
function Stretch({ which }: { which: 0 | 1 }) {
  return (
    <div aria-hidden="true" className={cn("flex justify-center md:row-start-1 md:block md:pt-11", which === 0 ? "md:col-start-2" : "md:col-start-4")}>
      <Rail leaves={LEAVES[0][which]} className="h-11 w-11 rotate-90 md:hidden" />
      {LEAVES.map((leaves, row) => (
        <Rail key={row} leaves={leaves[which]} className={cn("hidden h-[4.5rem] md:block", row === 1 && "rotate-180")} />
      ))}
    </div>
  );
}

function Place({ icon: Icon, name, states, phone, className, children }: { icon: LucideIcon; name: string; states: string[]; phone?: boolean; className?: string; children?: React.ReactNode }) {
  const { languageId } = useI18n();
  const { rows } = CLOUD_COPY[languageId].figure;
  return (
    <div className={cn("min-w-0 self-start overflow-hidden border border-border bg-surface-1", phone ? "rounded-[1.6rem]" : "rounded-2xl", className)}>
      <p className={cn("flex h-11 items-center gap-2 text-[13px] font-medium", phone ? "px-4" : "px-4 sm:px-5")}>
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate">{name}</span>
      </p>
      <ul>
        {rows.map((row, index) => {
          const Kind = KINDS[index];
          return (
            <li key={row.name} className={cn("flex h-[4.5rem] items-center gap-3 border-t border-border", phone ? "px-4" : "px-4 sm:px-5")}>
              {!phone && <Kind className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
              <span className="min-w-0">
                <span className={cn("block truncate font-medium", phone ? "text-xs" : "text-sm")}>{row.name}</span>
                <span className={cn("mt-0.5 flex items-start gap-1.5 text-muted-foreground", phone ? "text-[11px] leading-[1.3]" : "text-xs leading-snug")}>
                  <span className={cn("mt-[0.35em] h-1.5 w-1.5 shrink-0 rounded-full", STATES[index])} aria-hidden="true" />
                  {states[index]}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      {children}
    </div>
  );
}

/** `compact`: beside words that already say what the caption does, and with the phone as a line of the other computer. */
export function CloudFigure({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { languageId } = useI18n();
  const c = CLOUD_COPY[languageId].figure;
  const there = c.rows.map((row) => row.there);
  const figure = useRef<HTMLElement>(null);
  const [inSight, setInSight] = useState(true);
  useEffect(() => {
    const sight = new IntersectionObserver((entries) => setInSight(entries[entries.length - 1].isIntersecting));
    sight.observe(figure.current!);
    return () => sight.disconnect();
  }, []);
  return (
    <figure
      ref={figure}
      data-running={inSight || undefined}
      className={cn(
        "group grid md:grid-cols-[minmax(0,1fr)_2.5rem_10rem_2.5rem_minmax(0,1fr)]",
        !compact && "lg:grid-cols-[minmax(0,1fr)_3.5rem_10.5rem_3.5rem_minmax(0,1fr)_1rem_11rem] xl:grid-cols-[minmax(0,1fr)_5rem_11rem_5rem_minmax(0,1fr)_1.25rem_11.5rem]",
        className,
      )}
    >
      <Place icon={Laptop} name={c.laptop} states={c.rows.map((row) => row.here)} className="md:col-start-1 md:row-span-2 md:row-start-1">
        <p className="flex min-h-[4.25rem] flex-wrap content-center items-center gap-x-2 gap-y-0.5 border-t border-dashed border-rail/60 px-4 py-2 text-xs text-muted-foreground sm:px-5">
          <span className="font-medium text-foreground">{c.stays}</span>
          <span>{c.staying.join(" · ")}</span>
        </p>
      </Place>
      <Stretch which={0} />
      <div className="self-start overflow-hidden rounded-2xl border border-border bg-background-darker md:col-start-3 md:row-span-2 md:row-start-1">
        <p className="flex h-11 items-center justify-center gap-2 text-[13px] font-medium">
          <Cloud className="h-4 w-4" aria-hidden="true" />
          Cloud
        </p>
        <ul aria-hidden="true" className="max-md:pb-1">
          {SEALED.map((text, row) => (
            <li key={text} className="flex h-7 items-center justify-center md:h-[4.5rem] md:border-t md:border-border">
              <span className={cn("whitespace-pre text-center font-mono text-[11px] leading-5 tracking-[0.08em] text-muted-foreground opacity-70 motion-safe:group-data-[running]:animate-[sealed_8s_linear_var(--at)_3_both] md:w-[5.75rem] md:whitespace-normal", SEALS[row])}>{text}</span>
            </li>
          ))}
        </ul>
        <p className="flex min-h-[4.25rem] items-center justify-center gap-2 border-t border-border px-3 py-2 text-xs leading-snug text-muted-foreground">
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-foreground" aria-hidden="true" />
          <span className="min-w-0 text-pretty">{c.sealed}</span>
        </p>
      </div>
      <Stretch which={1} />
      <Place icon={Monitor} name={c.office} states={there} className={cn("md:col-start-5 md:row-span-2 md:row-start-1", !compact && "lg:row-span-1")}>
        <p className={cn("flex min-h-[4.25rem] items-center gap-3 border-t border-border px-4 py-2 text-xs text-muted-foreground sm:px-5", !compact && "lg:hidden")}>
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
          {c.phoneToo}
        </p>
      </Place>
      {!compact && <Place icon={Smartphone} name={c.phone} states={there} phone className="hidden lg:col-start-7 lg:row-start-1 lg:block" />}
      {!compact && <figcaption className="mt-4 text-pretty text-[13px] leading-snug text-muted-foreground md:col-span-5 lg:col-start-5 lg:col-end-8 lg:row-start-2 lg:mt-0 lg:pt-3.5">{c.caption}</figcaption>}
    </figure>
  );
}
