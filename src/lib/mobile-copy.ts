import type { LanguageId } from "@/lib/i18n";

/** Copy of the landing on a phone: Companion first, and Desktop as what it commands. */
export interface MobileCopy {
  /** Under the headline: where the work runs and what the phone is for. */
  lead: string;
  /** Desktop cannot be installed on a phone: take the link to the computer. */
  send: string;
  copied: string;
  tryCompanion: string;
  deskTitle: string;
  deskBody: string;
  /** Accessible name of the Desktop scenes' tabs. */
  scenes: string;
  deskHint: string;
}

export const MOBILE_COPY: Record<LanguageId, MobileCopy> = {
  en: {
    lead: "Follow missions from your phone with Companion. Earlier version · sample data. Interactive example with fictional data. The PWA demo is read-only.",
    send: "Send to my computer",
    copied: "Link copied",
    tryCompanion: "Open Companion",
    deskTitle: "The full app runs on your computer",
    deskBody: "Specrails Desktop is where agents plan, build and verify. This is the whole window, playing by itself.",
    scenes: "Scenes of Specrails Desktop",
    deskHint: "On your computer you can click all of it.",
  },
  es: {
    lead: "Sigue tus misiones desde el móvil con Companion. Versión anterior · datos de ejemplo. Simulación interactiva con datos ficticios. La demo de la PWA es de solo lectura.",
    send: "Enviar a mi ordenador",
    copied: "Enlace copiado",
    tryCompanion: "Abrir Companion",
    deskTitle: "La app completa vive en tu ordenador",
    deskBody: "Specrails Desktop es donde los agentes planifican, construyen y verifican. Esta es la ventana entera, reproduciéndose sola.",
    scenes: "Escenas de Specrails Desktop",
    deskHint: "En tu ordenador puedes tocarlo todo.",
  },
  fr: {
    lead: "Suivez vos missions sur mobile avec Companion. Version précédente · données fictives. Simulation interactive avec données fictives. La démo PWA est en lecture seule.",
    send: "Envoyer vers mon ordinateur",
    copied: "Lien copié",
    tryCompanion: "Ouvrir Companion",
    deskTitle: "L’app complète tourne sur votre ordinateur",
    deskBody: "Specrails Desktop est l’endroit où les agents planifient, construisent et vérifient. Voici la fenêtre entière, qui se joue toute seule.",
    scenes: "Scènes de Specrails Desktop",
    deskHint: "Sur votre ordinateur, tout est cliquable.",
  },
  de: {
    lead: "Verfolge Missionen mit Companion auf dem Handy. Ältere Version · Beispieldaten. Interaktive Simulation mit Beispieldaten. Die PWA-Demo ist schreibgeschützt.",
    send: "An meinen Computer senden",
    copied: "Link kopiert",
    tryCompanion: "Companion öffnen",
    deskTitle: "Die ganze App läuft auf deinem Computer",
    deskBody: "In Specrails Desktop planen, bauen und prüfen die Agenten. Das ist das ganze Fenster, es läuft von selbst ab.",
    scenes: "Szenen aus Specrails Desktop",
    deskHint: "Am Computer kannst du alles anklicken.",
  },
  pt: {
    lead: "Acompanhe missões no telemóvel com o Companion. Versão anterior · dados de exemplo. Simulação interativa com dados fictícios. A demonstração da PWA é só de leitura.",
    send: "Enviar para o meu computador",
    copied: "Link copiado",
    tryCompanion: "Abrir o Companion",
    deskTitle: "O app completo roda no seu computador",
    deskBody: "O Specrails Desktop é onde os agentes planejam, constroem e verificam. Esta é a janela inteira, rodando sozinha.",
    scenes: "Cenas do Specrails Desktop",
    deskHint: "No computador, dá para clicar em tudo.",
  },
  it: {
    lead: "Segui le missioni dal telefono con Companion. Versione precedente · dati di esempio. Simulazione interattiva con dati fittizi. La demo PWA è in sola lettura.",
    send: "Invia al mio computer",
    copied: "Link copiato",
    tryCompanion: "Apri Companion",
    deskTitle: "L’app completa gira sul tuo computer",
    deskBody: "In Specrails Desktop gli agenti pianificano, costruiscono e verificano. Questa è la finestra intera, che va da sola.",
    scenes: "Scene di Specrails Desktop",
    deskHint: "Sul computer puoi cliccare tutto.",
  },
  zh: {
    lead: "用 Companion 在手机上跟进任务。 旧版演示 · 示例数据. 交互模拟使用虚构数据。PWA 演示为只读。",
    send: "发送到我的电脑",
    copied: "链接已复制",
    tryCompanion: "打开 Companion",
    deskTitle: "完整的应用在你的电脑上运行",
    deskBody: "智能体在 Specrails Desktop 中规划、构建和验证。这是完整的窗口，正在自动播放。",
    scenes: "Specrails Desktop 的场景",
    deskHint: "在电脑上，一切都可以点击。",
  },
  ja: {
    lead: "Companion でスマートフォンからミッションを確認できます。 旧バージョン・サンプルデータ. 架空のデータによる操作体験です。PWA のデモは読み取り専用です。",
    send: "パソコンに送る",
    copied: "リンクをコピーしました",
    tryCompanion: "Companion を開く",
    deskTitle: "アプリ本体はパソコンで動きます",
    deskBody: "Specrails Desktop では、エージェントが計画し、実装し、検証します。これはウィンドウ全体の自動再生です。",
    scenes: "Specrails Desktop のシーン",
    deskHint: "パソコンではすべて操作できます。",
  },
};
