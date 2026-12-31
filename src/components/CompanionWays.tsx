import { ArrowUpRight, Cloud, QrCode, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CloudSoon } from "@/components/CloudSoon";
import { GuideLink } from "@/components/GuideLink";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { useI18n } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";

/** Where one signs in: the only page a cloud account answers to. */
export const CLOUD_COMPANION = "https://companion.specrails.dev";

/** In the order of `COMPANION_COPY.ways`: where each one is opened, and its article. */
const WAYS: { icon: LucideIcon; href: string; address: string; guide: string }[] = [
  { icon: QrCode, href: "/companion-app/", address: "specrails.dev/companion-app", guide: "integrations-mobile-companion" },
  { icon: Cloud, href: CLOUD_COMPANION, address: "companion.specrails.dev", guide: "cloud-phone-and-notices" },
];

/** The two ways of using Companion in two sentences, for the foot of the pitch. */
export function CompanionWaysNote({ className }: { className?: string }) {
  const { languageId } = useI18n();
  const { ways } = COMPANION_COPY[languageId];
  return (
    <dl className={className}>
      {ways.map(({ title, short }, index) => {
        const { icon: Icon, href, address } = WAYS[index];
        return (
          <div key={address} className="mt-3 flex items-start gap-2.5 text-pretty text-xs leading-relaxed text-muted-foreground">
            <Icon className="mt-[3px] h-3.5 w-3.5 shrink-0 text-foreground" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="mr-1.5 inline font-medium text-foreground">{title}{href === CLOUD_COMPANION && <> <CloudSoon className="px-1.5 py-0 text-[11px]" /></>}</dt>
              <dd className="inline">
                {short}{" "}
                {href === CLOUD_COMPANION && (
                  <a href={href} className="whitespace-nowrap text-foreground underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                    {address}
                  </a>
                )}
              </dd>
            </div>
          </div>
        );
      })}
    </dl>
  );
}

/** The two ways side by side, each question at the same height in both. */
export function CompanionWays() {
  const { languageId } = useI18n();
  const c = COMPANION_COPY[languageId];
  const open = [PRODUCT_COPY[languageId].companionCta, c.signIn];
  return (
    <div className="mt-20 border-t border-border pt-12 sm:mt-24">
      <h3 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{c.waysTitle}</h3>
      <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{c.waysBody}</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2 md:grid-rows-[repeat(6,auto)]">
        {c.ways.map(({ title, body, rows }, index) => {
          const { icon: Icon, href, address, guide } = WAYS[index];
          return (
            <section
              key={address}
              aria-labelledby={`companion-way-${index}`}
              className="grid gap-y-5 rounded-2xl border border-border bg-surface-1 p-6 sm:p-8 md:row-span-6 md:grid-rows-subgrid"
            >
              <div>
                <h4 id={`companion-way-${index}`} className="flex items-center gap-2.5 text-pretty break-keep text-lg font-semibold tracking-tight">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {title}{" "}
                  {href === CLOUD_COMPANION && <CloudSoon />}
                </h4>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
              <dl className="grid gap-y-5 md:row-span-4 md:grid-rows-subgrid">
                {rows.map((answer, row) => (
                  <div key={c.waysRows[row]} className="border-t border-border pt-4">
                    <dt className="text-sm font-medium">{c.waysRows[row]}</dt>
                    <dd className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">{answer}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-6">
                <Button asChild className="h-11 rounded-full px-5">
                  <a href={href}>
                    {open[index]}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
                <GuideLink to={guide} about={title} />
                <p className="basis-full text-xs text-muted-foreground">{address}</p>
              </div>
            </section>
          );
        })}
      </div>
      <p className="mt-6 text-pretty text-sm text-muted-foreground">{c.appDemo}</p>
    </div>
  );
}
