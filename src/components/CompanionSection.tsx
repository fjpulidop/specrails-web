import { ArrowRight, ArrowUpRight, BellRing, GitPullRequestDraft, Navigation, Reply, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CompanionDemo } from "@/components/demos/CompanionDemo";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { useI18n } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";

// One icon per COMPANION_DEMO_COPY bullet, in order.
const bulletIcons = [BellRing, Reply, Navigation, GitPullRequestDraft];

/**
 * Landing section for Specrails Companion: the localized pitch next to a
 * playable replica of the phone app. Drop-in replacement for
 * `CompanionShowcase` (same anchor, copy and CTAs).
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
      className={
        standalone
          ? "relative mx-auto max-w-6xl px-5 pb-20 pt-32 sm:px-8 sm:pt-40"
          : "relative mx-auto max-w-6xl scroll-mt-24 py-20 sm:py-28"
      }
    >
      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-16">
        <div className="min-w-0">
          <p className="mb-5 flex items-center gap-2 font-mono text-xs text-brand-violet">
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            Specrails Companion
          </p>
          <Heading className="text-balance max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {c.companionTitle}
          </Heading>
          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">
            {c.companionBody}
          </p>
          <p className="mt-3 max-w-xl text-pretty text-sm text-foreground">{companion.caption}</p>

          <h3 className="mt-9 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {demo.bulletsTitle}
          </h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {demo.bullets.map((bullet, index) => {
              const Icon = bulletIcons[index];
              return (
                <li
                  key={index}
                  className="flex items-start gap-3 rounded-card border border-border bg-surface-1 p-4 text-sm leading-snug"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-violet/10 text-brand-violet">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="pt-1.5">{bullet}</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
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
              className="mt-5 inline-flex items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-brand-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet"
            >
              {companion.discover}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
          <p className="mt-5 max-w-xl text-xs leading-relaxed text-muted-foreground">{c.companionNote}</p>
        </div>

        <div className="relative min-w-0">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <span className="absolute left-1/2 top-[18%] h-72 w-72 -translate-x-1/2 rounded-full bg-brand-cyan/15 blur-3xl" />
            <span className="absolute bottom-[12%] right-[8%] h-56 w-56 rounded-full bg-brand-violet/15 blur-3xl" />
          </div>
          <CompanionDemo
            className="relative"
            labels={{
              phone: demo.phoneLabel,
              auto: demo.auto,
              manual: demo.manual,
              replay: demo.replay,
              hint: demo.tryIt,
            }}
          />
        </div>
      </div>
    </section>
  );
}

export default CompanionSection;
