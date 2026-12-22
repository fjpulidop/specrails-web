import type { LanguageId } from "@/lib/i18n";

/** Copy for the landing's stage (hero + the app) and the app index. */
export interface LandingCopy {
  /** Accessible name of the stage's scene tabs. */
  scenes: string;
  next: string;
  /** Jump from the index to the matching scene. */
  showMe: string;
  guide: string;
  /** Heading of the feature index. */
  indexTitle: string;
}

export const LANDING_COPY: Record<LanguageId, LandingCopy> = {
  en: { scenes: "Scenes of the app", next: "Next", showMe: "See it live", guide: "Guide", indexTitle: "Everything around the agent" },
  es: { scenes: "Escenas de la aplicación", next: "Siguiente", showMe: "Verlo en vivo", guide: "Guía", indexTitle: "Todo lo que rodea al agente" },
  fr: { scenes: "Scènes de l’application", next: "Suivant", showMe: "Voir en direct", guide: "Guide", indexTitle: "Tout ce qui entoure l’agent" },
  de: { scenes: "Szenen der App", next: "Weiter", showMe: "Live ansehen", guide: "Anleitung", indexTitle: "Alles rund um den Agenten" },
  pt: { scenes: "Cenas do aplicativo", next: "Seguinte", showMe: "Ver ao vivo", guide: "Guia", indexTitle: "Tudo o que rodeia o agente" },
  it: { scenes: "Scene dell’app", next: "Avanti", showMe: "Guardala dal vivo", guide: "Guida", indexTitle: "Tutto ciò che circonda l’agente" },
  zh: { scenes: "应用场景", next: "下一个", showMe: "现场查看", guide: "指南", indexTitle: "围绕代理的一切" },
  ja: { scenes: "アプリのシーン", next: "次へ", showMe: "ライブで見る", guide: "ガイド", indexTitle: "エージェントを取り巻くすべて" },
};
