import type { LanguageId } from "@/lib/i18n";

/** Copy for the landing's live stage (hero + replicas) and the app index. */
export interface LandingCopy {
  /** Accessible name of the stage's scene tabs. */
  scenes: string;
  /** Short line over the window: the replica is live. */
  live: string;
  next: string;
  /** Jump from the index to the matching replica. */
  showMe: string;
  guide: string;
  /** Heading of the feature index. */
  indexTitle: string;
}

export const LANDING_COPY: Record<LanguageId, LandingCopy> = {
  en: {
    scenes: "Scenes of the live replica",
    live: "Live replica. It’s yours to click.",
    next: "Next",
    showMe: "See it live",
    guide: "Guide",
    indexTitle: "Everything around the agent",
  },
  es: {
    scenes: "Escenas de la réplica en vivo",
    live: "Réplica en vivo. Tócala, es tuya.",
    next: "Siguiente",
    showMe: "Verlo en vivo",
    guide: "Guía",
    indexTitle: "Todo lo que rodea al agente",
  },
  fr: {
    scenes: "Scènes de la réplique en direct",
    live: "Réplique en direct. Cliquez, elle est à vous.",
    next: "Suivant",
    showMe: "Voir en direct",
    guide: "Guide",
    indexTitle: "Tout ce qui entoure l’agent",
  },
  de: {
    scenes: "Szenen der Live-Replik",
    live: "Live-Replik. Klick einfach los.",
    next: "Weiter",
    showMe: "Live ansehen",
    guide: "Anleitung",
    indexTitle: "Alles rund um den Agenten",
  },
  pt: {
    scenes: "Cenas da réplica ao vivo",
    live: "Réplica ao vivo. Clique, é sua.",
    next: "Seguinte",
    showMe: "Ver ao vivo",
    guide: "Guia",
    indexTitle: "Tudo o que rodeia o agente",
  },
  it: {
    scenes: "Scene della replica dal vivo",
    live: "Replica dal vivo. Cliccala, è tua.",
    next: "Avanti",
    showMe: "Guardalo dal vivo",
    guide: "Guida",
    indexTitle: "Tutto ciò che circonda l’agente",
  },
  zh: {
    scenes: "实时复刻的场景",
    live: "实时复刻，随便点。",
    next: "下一个",
    showMe: "现场查看",
    guide: "指南",
    indexTitle: "围绕智能体的一切",
  },
  ja: {
    scenes: "ライブレプリカのシーン",
    live: "ライブレプリカ。自由に触ってください。",
    next: "次へ",
    showMe: "ライブで見る",
    guide: "ガイド",
    indexTitle: "エージェントを取り巻くすべて",
  },
};
