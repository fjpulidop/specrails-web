import type { AppDemo } from "@/components/demos/DesktopFrame";
import { DEMO_COPY } from "@/lib/demo-copy";
import { useI18n, type LanguageId } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const COPY: Record<LanguageId, { late: string; lost: string; again: string }> = {
  en: { late: "The demo is taking longer than usual.", lost: "Part of the demo did not load.", again: "Try again" },
  es: { late: "La demo está tardando más de lo normal.", lost: "Una parte de la demo no se ha cargado.", again: "Volver a intentarlo" },
  fr: { late: "La démo met plus de temps que d’habitude.", lost: "Une partie de la démo ne s’est pas chargée.", again: "Réessayer" },
  de: { late: "Die Demo braucht länger als sonst.", lost: "Ein Teil der Demo wurde nicht geladen.", again: "Erneut versuchen" },
  pt: { late: "A demo está demorando mais do que o normal.", lost: "Uma parte da demo não carregou.", again: "Tentar novamente" },
  it: { late: "La demo ci sta mettendo più del solito.", lost: "Una parte della demo non si è caricata.", again: "Riprova" },
  zh: { late: "演示的加载时间比平时长。", lost: "演示有一部分没有加载成功。", again: "重试" },
  ja: { late: "デモの読み込みに時間がかかっています。", lost: "デモの一部を読み込めませんでした。", again: "もう一度試す" },
};

/** What is in a frame until its scene is on screen, and what the visitor can do when it does not come. */
export function DemoWait({ demo: { trouble, restart }, className }: { demo: AppDemo; className?: string }) {
  const { languageId } = useI18n();
  const copy = COPY[languageId];
  return (
    <div className={cn("absolute inset-0 flex flex-col items-center justify-center gap-[0.9em] px-6 text-center", className)}>
      <p role="status">{trouble ? copy[trouble] : DEMO_COPY[languageId].loading}</p>
      {trouble && (
        <button
          type="button"
          onClick={restart}
          className="inline-flex min-h-[2.75em] items-center rounded-full border border-current px-[1.25em] font-medium transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copy.again}
        </button>
      )}
    </div>
  );
}
