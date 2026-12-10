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
    lead: "Specrails works on your computer. From your phone, you decide with Companion.",
    send: "Send to my computer",
    copied: "Link copied",
    tryCompanion: "Open Companion",
    deskTitle: "The full app runs on your computer",
    deskBody: "Specrails Desktop is where agents plan, build and verify. This is the whole window, playing by itself.",
    scenes: "Scenes of Specrails Desktop",
    deskHint: "On your computer you can click all of it.",
  },
  es: {
    lead: "Specrails trabaja en tu ordenador. Desde el móvil, tú decides con Companion.",
    send: "Enviar a mi ordenador",
    copied: "Enlace copiado",
    tryCompanion: "Abrir Companion",
    deskTitle: "La app completa vive en tu ordenador",
    deskBody: "Specrails Desktop es donde los agentes planifican, construyen y verifican. Esta es la ventana entera, reproduciéndose sola.",
    scenes: "Escenas de Specrails Desktop",
    deskHint: "En tu ordenador puedes tocarlo todo.",
  },
  fr: {
    lead: "Specrails travaille sur votre ordinateur. Depuis votre téléphone, vous décidez avec Companion.",
    send: "Envoyer vers mon ordinateur",
    copied: "Lien copié",
    tryCompanion: "Ouvrir Companion",
    deskTitle: "L’app complète tourne sur votre ordinateur",
    deskBody: "Specrails Desktop est l’endroit où les agents planifient, construisent et vérifient. Voici la fenêtre entière, qui se joue toute seule.",
    scenes: "Scènes de Specrails Desktop",
    deskHint: "Sur votre ordinateur, tout est cliquable.",
  },
  de: {
    lead: "Specrails arbeitet auf deinem Computer. Am Handy entscheidest du mit Companion.",
    send: "An meinen Computer senden",
    copied: "Link kopiert",
    tryCompanion: "Companion öffnen",
    deskTitle: "Die ganze App läuft auf deinem Computer",
    deskBody: "In Specrails Desktop planen, bauen und prüfen die Agenten. Das ist das ganze Fenster, es läuft von selbst ab.",
    scenes: "Szenen aus Specrails Desktop",
    deskHint: "Am Computer kannst du alles anklicken.",
  },
  pt: {
    lead: "O Specrails trabalha no seu computador. Pelo celular, você decide com o Companion.",
    send: "Enviar para o meu computador",
    copied: "Link copiado",
    tryCompanion: "Abrir o Companion",
    deskTitle: "O app completo roda no seu computador",
    deskBody: "O Specrails Desktop é onde os agentes planejam, constroem e verificam. Esta é a janela inteira, rodando sozinha.",
    scenes: "Cenas do Specrails Desktop",
    deskHint: "No computador, dá para clicar em tudo.",
  },
  it: {
    lead: "Specrails lavora sul tuo computer. Dal telefono decidi tu, con Companion.",
    send: "Invia al mio computer",
    copied: "Link copiato",
    tryCompanion: "Apri Companion",
    deskTitle: "L’app completa gira sul tuo computer",
    deskBody: "In Specrails Desktop gli agenti pianificano, costruiscono e verificano. Questa è la finestra intera, che va da sola.",
    scenes: "Scene di Specrails Desktop",
    deskHint: "Sul computer puoi cliccare tutto.",
  },
  zh: {
    lead: "Specrails 在你的电脑上工作，你在手机上用 Companion 做决定。",
    send: "发送到我的电脑",
    copied: "链接已复制",
    tryCompanion: "打开 Companion",
    deskTitle: "完整的应用在你的电脑上运行",
    deskBody: "智能体在 Specrails Desktop 中规划、构建和验证。这是完整的窗口，正在自动播放。",
    scenes: "Specrails Desktop 的场景",
    deskHint: "在电脑上，一切都可以点击。",
  },
  ja: {
    lead: "Specrails はパソコンで作業し、あなたはスマートフォンの Companion で判断します。",
    send: "パソコンに送る",
    copied: "リンクをコピーしました",
    tryCompanion: "Companion を開く",
    deskTitle: "アプリ本体はパソコンで動きます",
    deskBody: "Specrails Desktop では、エージェントが計画し、実装し、検証します。これはウィンドウ全体の自動再生です。",
    scenes: "Specrails Desktop のシーン",
    deskHint: "パソコンではすべて操作できます。",
  },
};
