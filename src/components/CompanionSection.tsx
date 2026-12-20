import { ArrowRight, ArrowUpRight, LockKeyhole, Monitor, QrCode, ShieldCheck, Tablet } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { tour } from "./demos/tour-copy";
import { CompanionPair } from "@/components/demos/companion/CompanionPair";
import { SpecrailsLogo } from "@/components/SpecrailsLogo";
import { COMPANION_COPY, type CompanionMoment } from "@/lib/companion-copy";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { useI18n } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/** Bump when the screenshots under public/companion/ are regenerated. */
export const COMPANION_SCREENS_VERSION = "20261220";

/** Real app screens (demo data), in the order of `COMPANION_COPY.moments`. */
const momentScreens = ["delivery", "inbox", "mission", "recover"] as const;
/** In the order of `COMPANION_COPY.more`. */
const moreScreens = ["rails", "search", "analytics"] as const;
/** In the order of `COMPANION_COPY.how`. */
const howIcons = [QrCode, LockKeyhole, ShieldCheck, Monitor];

function screenSrc(name: string) {
  return `/companion/screen-${name}.webp?v=${COMPANION_SCREENS_VERSION}`;
}

/** A real Companion screenshot in a quiet device frame (1206×2622 sources). */
function PhoneShot({ name, alt, className }: { name: string; alt: string; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[1.9rem] border border-border bg-surface-2 p-1.5 shadow-xl",
        className,
      )}
    >
      <img
        src={screenSrc(name)}
        alt={alt}
        width={603}
        height={1311}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full rounded-[1.5rem] bg-background"
      />
    </div>
  );
}

function Moment({ moment, screen }: { moment: CompanionMoment; screen: string }) {
  return (
    <li className="flex w-[68vw] max-w-[17rem] shrink-0 snap-start flex-col sm:w-auto sm:max-w-none">
      <PhoneShot name={screen} alt={moment.alt} />
      <h4 className="mt-5 text-pretty font-medium">{moment.title}</h4>
      <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{moment.body}</p>
    </li>
  );
}

/**
 * Specrails Companion: the pitch next to a playable pair, the phone app and
 * the Specrails Desktop window it drives, with four triggers for the four
 * moments worth trying. Standalone (`/companion`) it adds the real app's
 * screens, the rest of the app and how pairing and the connection work.
 */
export function CompanionSection({ standalone = false }: { standalone?: boolean }) {
  const { languageId } = useI18n();
  const c = PRODUCT_COPY[languageId];
  const companion = COMPANION_COPY[languageId];
  const demo = COMPANION_DEMO_COPY[languageId];
  const Heading = standalone ? "h1" : "h2";

  return (
    <section
      id="companion"
      aria-labelledby="companion-heading"
      className={
        standalone
          ? "relative mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-36 xl:px-0 short:pt-[6.5rem]"
          : "relative mx-auto max-w-6xl scroll-mt-12 py-20 sm:py-24 short:scroll-mt-6 short:py-20"
      }
    >
      {/* Phone width: the pitch, then the replica (the hero), then the links. From lg: pitch and links beside it. */}
      <div className="grid gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,39rem)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-0 xl:grid-cols-[minmax(0,1fr)_minmax(0,43.5rem)] xl:gap-x-14">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <p className="mb-6 flex items-center short:mb-4 gap-2.5 text-sm font-medium text-foreground">
            <SpecrailsLogo height={13} className="text-foreground" />
            <span>Companion</span>
          </p>
          <Heading
            id="companion-heading"
            className="text-balance max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-4xl xl:text-5xl short:text-[2.5rem] short:leading-[1.12]"
          >
            {c.companionTitle}
          </Heading>
          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground short:mt-5 short:text-[15px]">
            {c.companionBody}
          </p>
          <p className="mt-4 max-w-xl text-pretty text-base font-medium text-foreground">{companion.caption}</p>
          <p className="mt-3 text-sm text-muted-foreground">{tour.access[languageId]}</p>
        </div>

        <CompanionPair
          publicTour
          className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
          labels={{
            phone: demo.phoneLabel,
            desktop: demo.desktopLabel,
            fromPhone: demo.fromPhone,
            auto: demo.auto,
            manual: demo.manual,
            replay: demo.replay,
            hint: demo.tryIt,
            tryTitle: companion.demoTitle,
          }}
          tries={companion.moments.map((moment, index) => ({ title: moment.title, line: companion.tries[index] }))}
        />

        <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:mt-8 short:mt-6">
          <div className="flex flex-wrap gap-3">
            <Button asChild className="h-12 rounded-full px-6">
              <a href="/companion-app/">
                {c.companionCta}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
            <Button asChild variant="outline" className="h-12 rounded-full px-6">
              <Link to="/docs/integrations-mobile-companion">
                {c.learn}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          {standalone ? null : (
            <Link
              to="/companion"
              className="mt-5 inline-flex items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet"
            >
              {companion.discover}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
          <p className="mt-6 max-w-xl text-pretty text-xs leading-relaxed text-muted-foreground">
            {c.companionNote}
          </p>
        </div>
      </div>

      {standalone ? (
        <>
          <div className="mt-20 border-t border-border pt-12 sm:mt-24">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
              <h3 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
                {companion.screensTitle}
              </h3>
              <p className="text-xs text-muted-foreground">{companion.screensNote}</p>
            </div>
            <ul
              className="-mx-5 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-8 sm:gap-y-12 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4"
            >
              {companion.moments.map((moment, index) => (
                <Moment key={momentScreens[index]} moment={moment} screen={momentScreens[index]} />
              ))}
            </ul>
          </div>

          <div className="mt-20 border-t border-border pt-12 sm:mt-24">
            <h3 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{companion.moreTitle}</h3>
            <ul className="-mx-5 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-8 sm:overflow-visible sm:px-0 sm:pb-0 lg:max-w-4xl">
              {companion.more.map((moment, index) => (
                <Moment key={moreScreens[index]} moment={moment} screen={moreScreens[index]} />
              ))}
            </ul>
            <p className="mt-10 flex max-w-2xl items-start gap-3 text-pretty text-sm leading-relaxed text-muted-foreground">
              <Tablet className="mt-0.5 h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
              {companion.tablet}
            </p>
          </div>

          <div className="mt-20 border-t border-border pt-12 sm:mt-24">
            <h3 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{companion.howTitle}</h3>
            <ul className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2">
              {companion.how.map((item, index) => {
                const Icon = howIcons[index] ?? Monitor;
                return (
                  <li key={item.title} className="flex gap-4">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
                    <div className="min-w-0">
                      <h4 className="text-pretty font-medium">{item.title}</h4>
                      <p className="mt-2 max-w-prose text-pretty text-sm leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-12 flex flex-wrap gap-3">
              <Button asChild className="h-12 rounded-full px-6">
                <a href="/companion-app/">
                  {c.companionCta}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-full px-6">
                <Link to="/docs/integrations-mobile-companion">
                  {c.learn}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}

export default CompanionSection;
