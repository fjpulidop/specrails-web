import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  Bell,
  ChartColumn,
  Cloud,
  Eye,
  FolderDown,
  Github,
  History,
  KeyRound,
  Laptop,
  MessageSquare,
  MonitorSmartphone,
  MousePointerClick,
  Play,
  Send,
  ShieldCheck,
  UserRoundMinus,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CloudFigure } from "@/components/CloudFigure";
import { CloudSoon } from "@/components/CloudSoon";
import FooterSection from "@/components/FooterSection";
import { GuideLink } from "@/components/GuideLink";
import Navbar from "@/components/Navbar";
import { PageLink } from "@/components/PageLink";
import { RestartScene, SceneWindow } from "@/components/SceneWindow";
import { SpecrailsLogo } from "@/components/SpecrailsLogo";
import { usePhoneLayout } from "@/hooks/usePhoneLayout";
import { useSeo } from "@/hooks/useSeo";
import { CLOUD_COPY } from "@/lib/cloud-copy";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { DEMO_COPY } from "@/lib/demo-copy";
import { hasScene } from "@/lib/demo-scenes";
import { useI18n } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";
import { VIDEOS } from "@/lib/videos-copy";

/** In the order of `CLOUD_COPY.can`, with the article that explains each one, and its page if it has one. */
const CAN: { icon: LucideIcon; guide: string; page?: string }[] = [
  { icon: Eye, guide: "cloud-several-computers" },
  { icon: MessageSquare, guide: "cloud-several-computers#continue-here" },
  { icon: Send, guide: "cloud-ask-another-computer" },
  { icon: Bell, guide: "cloud-phone-and-notices", page: "/companion" },
  { icon: ChartColumn, guide: "cloud-several-computers#spending" },
  { icon: FolderDown, guide: "cloud-several-computers#open-projects" },
  { icon: History, guide: "specs-inside-a-spec" },
];
/** In the order of `CLOUD_COPY.how`. */
const HOW: { icon: LucideIcon; guide: string }[] = [
  { icon: Github, guide: "cloud-profiles" },
  { icon: KeyRound, guide: "cloud-profiles#recovery-code" },
  { icon: MonitorSmartphone, guide: "cloud-profiles#second-computer" },
  { icon: ShieldCheck, guide: "cloud-ask-another-computer#accept-orders" },
];

/** The app itself, on its Cloud scene, with what to try in it. */
function RunningScene() {
  const { languageId } = useI18n();
  const demos = DEMO_COPY[languageId];
  const [run, setRun] = useState(0);
  const restart = () => setRun((n) => n + 1);
  return (
    <>
      <SceneWindow id="cloud" run={run} onRestart={restart} />
      <div className="mt-3 flex items-start justify-between gap-6">
        <p className="flex items-start gap-2 text-[13px] leading-snug text-muted-foreground">
          <MousePointerClick className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" aria-hidden="true" />
          <span className="min-w-0">
            <span className="text-foreground">{demos.tryIt}:</span> {demos.tabs.cloud.hint}
          </span>
        </p>
        <RestartScene onRestart={restart} className="-mt-1.5 h-8 w-8 hover:bg-surface-2" />
      </div>
    </>
  );
}

function Hero({ running }: { running: boolean }) {
  const { languageId, content } = useI18n();
  const c = CLOUD_COPY[languageId];
  const film = VIDEOS.find(({ scene }) => scene === "cloud");
  return (
    <section aria-labelledby="cloud-title" className="mx-auto max-w-6xl pb-16 pt-[5.25rem] sm:pb-24 sm:pt-[5.75rem]">
      {/* The landing's own composition: with the app running, it goes beside the words on a low window. */}
      <div className={cn(running && "short:grid short:grid-cols-[15rem_minmax(0,1fr)] short:grid-rows-[auto_auto_minmax(0,1fr)] short:items-start short:gap-x-9")}>
        <div className={cn("grid gap-y-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-x-12", running && "short:contents")}>
          <div className={cn(running && "short:col-span-2 short:mb-6")}>
            <p className={cn("mb-4 flex items-center gap-2.5 text-sm font-medium", running && "short:mb-3")}>
              <SpecrailsLogo height={13} />
              Cloud{" "}
              <CloudSoon />
            </p>
            <h1 id="cloud-title" className={cn("text-balance break-keep text-[clamp(2.1rem,3.9vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em]", running && "short:text-[clamp(2.1rem,3vw,2.6rem)] short:leading-[1.15] short:tracking-[-0.022em]")}>
              <span className={cn("lg:block", running && "short:inline")}>{c.title}</span> <span className={cn("text-muted-foreground lg:block", running && "short:inline")}>{c.accent}</span>
            </h1>
          </div>
          <div className={cn("max-w-xl space-y-3 text-pretty text-[15px] leading-relaxed sm:text-base lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-end", running && "short:col-start-1 short:row-span-1 short:row-start-2 short:self-start short:text-[13px] short:leading-relaxed")}>
            <p className="text-muted-foreground">{c.body}</p>
            <p className="font-medium">{c.choice}</p>
          </div>
          <div className={cn("flex flex-wrap items-center gap-x-5 gap-y-3 lg:self-end", running && "short:col-start-1 short:row-start-3 short:mt-4 short:self-start")}>
            <Button asChild size="lg" className="h-11 rounded-full bg-foreground px-6 text-background hover:bg-foreground/90">
              <Link to="/download">
                {content.nav.download}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            {film && (
              <Link to={`/learn?ep=${film.episode}`} className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                {c.film}
              </Link>
            )}
            <p className="text-[13px] text-muted-foreground">{c.invited}</p>
          </div>
        </div>
        <div className={cn("mt-8 motion-safe:animate-[stage-rise_700ms_cubic-bezier(0.22,1,0.36,1)_both]", running ? "short:col-start-2 short:row-span-2 short:row-start-2 short:mt-0 short:[--stage-fit:clamp(380px,calc(100svh-17.75rem),600px)]" : "sm:mt-12")}>
          {running ? <RunningScene /> : <CloudFigure />}
        </div>
      </div>
    </section>
  );
}

function WhatYouCanDo() {
  const { languageId } = useI18n();
  const c = CLOUD_COPY[languageId];
  return (
    <section aria-labelledby="cloud-can" className="-mx-5 border-y border-border bg-surface-1/50 px-5 py-16 sm:-mx-8 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="cloud-can" className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {c.canTitle}
          </h2>
          <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-muted-foreground">{c.canBody}</p>
        </div>
        <ul className="border-t border-border">
          {c.can.map(({ title, body }, index) => {
            const { icon: Icon, guide, page } = CAN[index];
            return (
              <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-b border-border py-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start sm:gap-x-5">
                <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <div className="min-w-0">
                  <h3 className="text-pretty font-medium">{title}</h3>
                  <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">{body}</p>
                  {page && <PageLink to={page}>{COMPANION_COPY[languageId].discover}</PageLink>}
                </div>
                <div className="col-start-2 sm:col-start-3">
                  <GuideLink to={guide} about={title} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function HowItWorks() {
  const { languageId } = useI18n();
  const c = CLOUD_COPY[languageId];
  return (
    <section aria-labelledby="cloud-how" className="mx-auto max-w-6xl py-16 sm:py-24">
      <h2 id="cloud-how" className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        {c.howTitle}
      </h2>
      <ol className="relative mt-10 grid gap-y-8 lg:grid-cols-4 lg:gap-x-10">
        {/* The rail the four stops sit on. */}
        <span className="absolute bottom-3 left-[15px] top-3 w-px bg-border lg:bottom-auto lg:left-0 lg:right-0 lg:top-4 lg:h-px lg:w-auto" aria-hidden="true" />
        {c.how.map(({ title, body }, index) => {
          const { icon: Icon, guide } = HOW[index];
          return (
            <li key={title} className="relative flex gap-4 lg:block">
              <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 pt-1 lg:pt-5">
                <h3 className="text-pretty font-medium">{title}</h3>
                <p className="mt-2 max-w-prose text-pretty text-sm leading-relaxed text-muted-foreground">{body}</p>
                <GuideLink to={guide} about={title} />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Pieces({ icon: Icon, title, note, pieces }: { icon: LucideIcon; title: string; note: string; pieces: string[] }) {
  return (
    <div className="min-w-0">
      <h3 className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        {title}
      </h3>
      <p className="mt-1 text-pretty text-sm text-muted-foreground">{note}</p>
      <ul className="mt-5 border-t border-border">
        {pieces.map((piece) => (
          <li key={piece} className="border-b border-border py-3.5 text-pretty text-sm leading-relaxed">
            {piece}
          </li>
        ))}
      </ul>
    </div>
  );
}

function WhatIsKept({ figure }: { figure: boolean }) {
  const { languageId } = useI18n();
  const c = CLOUD_COPY[languageId];
  return (
    <section aria-labelledby="cloud-kept" className="-mx-5 border-y border-border bg-surface-1/50 px-5 py-16 sm:-mx-8 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 id="cloud-kept" className="max-w-3xl text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {c.keptTitle}
        </h2>
        {figure && <CloudFigure className="mt-10" />}
        <div className="mt-10 grid gap-x-16 gap-y-12 md:grid-cols-2">
          <Pieces icon={Cloud} title={c.goes} note={c.goesNote} pieces={c.going} />
          <Pieces icon={Laptop} title={c.stays} note={c.staysNote} pieces={c.staying} />
        </div>
        <div className="mt-12 grid gap-x-16 gap-y-6 text-pretty text-sm leading-relaxed text-muted-foreground md:grid-cols-2">
          <p className="flex items-start gap-3">
            <Eye className="mt-0.5 h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
            {c.sees}
          </p>
          <p className="flex items-start gap-3">
            <UserRoundMinus className="mt-0.5 h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
            {c.leave}
          </p>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link to="/privacy#cloud" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
            {c.privacy}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <GuideLink to="cloud-keys-and-account" about={c.keptTitle} />
        </div>
      </div>
    </section>
  );
}

function WhatItDoesNot() {
  const { languageId } = useI18n();
  const c = CLOUD_COPY[languageId];
  return (
    <section aria-labelledby="cloud-not" className="mx-auto max-w-6xl py-16 sm:py-24">
      <h2 id="cloud-not" className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        {c.notTitle}
      </h2>
      <ul className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
        {c.not.map(({ title, body }) => (
          <li key={title}>
            <X className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <h3 className="mt-3 text-pretty font-medium">{title}</h3>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Specrails Cloud: what it gives, how one begins, and what it keeps. */
export default function CloudPage() {
  const { languageId } = useI18n();
  const c = CLOUD_COPY[languageId];
  // A demo from before the scene, or a phone, where Desktop does not fit, shows the figure in its place.
  const running = !usePhoneLayout() && hasScene("cloud");
  useSeo({ title: `Specrails Cloud — ${c.title} ${c.accent}`, description: c.body, canonical: "https://specrails.dev/cloud" });
  return (
    <div className="min-h-screen bg-background">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-surface-2 focus:px-4 focus:py-2">
        {PRODUCT_COPY[languageId].skip}
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="px-5 outline-none sm:px-8">
        <Hero running={running} />
        <WhatYouCanDo />
        <HowItWorks />
        <WhatIsKept figure={running} />
        <WhatItDoesNot />
      </main>
      <FooterSection />
    </div>
  );
}
