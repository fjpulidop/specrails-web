import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, Play, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CloudSoon } from "@/components/CloudSoon";
import { CLOUD_COMPANION } from "@/components/CompanionWays";
import { CompanionPair } from "@/components/demos/CompanionPair";
import { EpisodePoster } from "@/components/EpisodePoster";
import { EPISODES, type Episode } from "@/films/episodes";
import { wakeSound } from "@/films/sound";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { PHONE_FILMS as FILMS } from "@/lib/demo-copy";
import { useI18n } from "@/lib/i18n";
import { MOBILE_COPY } from "@/lib/mobile-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";
import { VIDEOS_COPY } from "@/lib/videos-copy";

/*
 * The landing on a phone. Nobody can install Desktop here, so the page opens
 * on the part of Specrails that belongs in this hand: Companion itself, at the
 * width of the screen. Desktop follows in short films of the Learn series, and
 * the call to action is to take Specrails to the computer.
 */

const SITE = "https://specrails.dev/";

/** Shares the site, or copies its link where there is no share sheet. */
function SendToComputer({ className }: { className?: string }) {
  const { languageId } = useI18n();
  const m = MOBILE_COPY[languageId];
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  useEffect(() => {
    if (state !== "copied") return;
    const id = window.setTimeout(() => setState("idle"), 2500);
    return () => window.clearTimeout(id);
  }, [state]);

  const send = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Specrails", url: SITE });
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(SITE);
      setState("copied");
    } catch {
      setState("manual");
    }
  };

  return (
    <div className={className}>
      <Button onClick={() => void send()} className="h-12 w-full rounded-full px-5">
        {state === "copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share className="h-4 w-4" aria-hidden="true" />}
        <span aria-live="polite">{state === "copied" ? m.copied : m.send}</span>
      </Button>
      {state === "manual" && <p className="mt-2 select-all text-center text-sm text-foreground">specrails.dev</p>}
    </div>
  );
}

function CompanionHero() {
  const { languageId } = useI18n();
  const product = PRODUCT_COPY[languageId];
  const companion = COMPANION_COPY[languageId];
  const m = MOBILE_COPY[languageId];

  return (
    <section id="hero" aria-labelledby="hero-title" className="pb-14 pt-[5.25rem]">
      <h1 id="hero-title" className="text-balance text-2xl font-semibold leading-[1.15] tracking-[-0.02em]">
        {product.title} <span className="text-muted-foreground">{product.accent}</span>
      </h1>
      <p className="mt-1.5 text-pretty text-sm leading-snug text-muted-foreground">{m.lead}</p>

      <div id="companion" className="mx-auto mt-4 w-full max-w-[26rem] scroll-mt-[5.25rem]">
        <CompanionPair />
      </div>

      <div className="mx-auto mt-8 flex max-w-[26rem] flex-col gap-3">
        <SendToComputer />
        <Button asChild variant="outline" className="h-12 rounded-full">
          <a href="/companion-app/">
            {m.tryCompanion}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
        <a href={CLOUD_COMPANION} className="inline-flex min-h-11 items-center justify-center gap-1.5 text-sm underline-offset-4 hover:underline">
          {companion.signIn}{" "}
          <CloudSoon />
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <Link to="/companion" className="inline-flex min-h-11 items-center justify-center text-sm text-muted-foreground underline-offset-4 hover:underline">
          {companion.discover}
        </Link>
      </div>
    </section>
  );
}

// It weighs what a scene weighs: it comes when somebody presses play.
const FilmPlayer = lazy(() => import("@/films/FilmPlayer").then((module) => ({ default: module.FilmPlayer })));

/** Desktop in short films, for who cannot open it here. */
function DesktopFilms() {
  const { languageId } = useI18n();
  const { hash } = useLocation();
  const m = MOBILE_COPY[languageId];
  const series = VIDEOS_COPY[languageId];
  const [chosen, setChosen] = useState(0);
  const [film, setFilm] = useState<Episode>();
  const ref = useRef<HTMLElement>(null);

  const choose = (index: number) => {
    setChosen(index);
    setFilm(undefined);
  };

  // "See it live" (`#demo-rails`) opens what there is of that scene here.
  useEffect(() => {
    const name = hash.startsWith("#demo-") ? hash.slice(6) : "";
    const index = FILMS.findIndex((candidate) => candidate.name === name);
    if (index >= 0) choose(index);
    const target = index >= 0 ? ref.current : name === "companion" ? document.getElementById("companion") : null;
    target?.scrollIntoView?.({ block: "start", behavior: "smooth" });
  }, [hash]);

  const { entry } = FILMS[chosen];
  const copy = series.videos[entry.id];
  const current = useRef(entry.id);
  current.current = entry.id;
  const play = () => {
    // Its sound has to begin in this press.
    wakeSound();
    void EPISODES[entry.id]().then((loaded) => current.current === entry.id && setFilm(loaded));
  };

  return (
    <section ref={ref} id="product" aria-labelledby="desktop-title" className="scroll-mt-16 border-t border-border py-14">
      <h2 id="desktop-title" className="text-balance text-3xl font-semibold leading-tight tracking-tight">
        {m.deskTitle}
      </h2>
      <p className="mt-3 text-pretty text-[15px] leading-relaxed text-muted-foreground">{m.deskBody}</p>

      <div role="group" aria-label={m.scenes} className="-mx-5 mt-6 flex snap-x gap-2 overflow-x-auto scroll-px-5 px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {FILMS.map(({ name, entry: { id } }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === chosen}
            onClick={() => choose(index)}
            className={cn(
              "min-h-11 shrink-0 snap-start rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              index === chosen ? "border-foreground/40 bg-surface-2 text-foreground" : "border-border text-muted-foreground",
            )}
          >
            {series.videos[id].title}
          </button>
        ))}
      </div>

      <div className="relative mt-4 aspect-[4/5] overflow-hidden rounded-[1.25rem] border border-border">
        {film ? (
          <Suspense fallback={<EpisodePoster entry={entry} featured />}>
            <FilmPlayer key={entry.id} film={film.film} texts={film.texts} className="h-full w-full" />
          </Suspense>
        ) : (
          <>
            <EpisodePoster entry={entry} featured />
            <button
              type="button"
              onClick={play}
              aria-label={`${series.play}: ${copy.title}`}
              className="absolute inset-0 flex items-end justify-center pb-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-foreground text-background">
                <Play className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden="true" />
              </span>
            </button>
          </>
        )}
      </div>

      <h3 className="mt-4 font-semibold">{copy.title}</h3>
      <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">{copy.summary}</p>
      <Link to="/learn" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm text-foreground underline-offset-4 hover:underline">
        {m.allFilms}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>

      <p className="mt-6 text-center text-sm text-muted-foreground">{m.deskHint}</p>
      <SendToComputer className="mx-auto mt-3 max-w-[26rem]" />
    </section>
  );
}

export function MobileLanding() {
  return (
    <>
      <CompanionHero />
      <DesktopFilms />
    </>
  );
}

export default MobileLanding;
