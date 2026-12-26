import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getDocBySlug } from "@/lib/docs-registry";
import { useI18n } from "@/lib/i18n";
import { LANDING_COPY } from "@/lib/landing-copy";

/**
 * The guide's article about something: `to` is its slug, with the heading if the
 * answer is in one (`cloud-several-computers#continue-here`). The guide comes
 * from Desktop with its own releases: an article it does not have yet has no link.
 */
export function GuideLink({ to, about }: { to: string; about: string }) {
  const { languageId } = useI18n();
  if (!getDocBySlug(to.split("#")[0], languageId)) return null;
  return (
    <Link
      to={`/docs/${to}`}
      className="inline-flex min-h-11 items-center gap-1 rounded-full text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-8"
    >
      {LANDING_COPY[languageId].guide} <span className="sr-only">{about}</span>
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
}
