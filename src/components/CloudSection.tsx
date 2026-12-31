import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { CloudFigure } from "@/components/CloudFigure";
import { CloudSoon } from "@/components/CloudSoon";
import { SpecrailsLogo } from "@/components/SpecrailsLogo";
import { CLOUD_COPY } from "@/lib/cloud-copy";
import { useI18n } from "@/lib/i18n";

/** Specrails Cloud on the landing: its one idea, with a picture where there is room for it, and the way to its page. */
export function CloudSection() {
  const { languageId } = useI18n();
  const c = CLOUD_COPY[languageId];
  return (
    <section
      id="cloud"
      aria-labelledby="cloud-heading"
      className="mx-auto grid max-w-6xl scroll-mt-20 gap-x-12 gap-y-5 border-t border-border py-14 sm:py-24 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,43.5rem)] xl:gap-x-14"
    >
      <div className="min-w-0 xl:self-end">
        <p className="mb-6 flex items-center gap-2.5 text-sm font-medium">
          <SpecrailsLogo height={13} />
          Cloud{" "}
          <CloudSoon />
        </p>
        <h2 id="cloud-heading" className="text-balance break-keep text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {c.title} <span className="text-muted-foreground">{c.accent}</span>
        </h2>
      </div>
      <div className="min-w-0 lg:self-end xl:self-start">
        <p className="max-w-xl text-pretty text-base leading-relaxed text-muted-foreground short:text-[15px]">{c.body}</p>
        <p className="mt-4 max-w-xl text-pretty text-base font-medium short:text-[15px]">{c.choice}</p>
        <Link
          to="/cloud"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {c.discover}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
      <CloudFigure
        compact
        className="hidden md:mt-5 md:grid lg:col-span-2 xl:col-span-1 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:self-center"
      />
    </section>
  );
}
