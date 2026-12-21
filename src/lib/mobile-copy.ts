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
    lead: "Read-only demo. Pair Desktop to send messages or change a Spec’s status.",
    send: "Send to my computer",
    copied: "Link copied",
    tryCompanion: "Open Companion",
    deskTitle: "The full app runs on your computer",
    deskBody: "Specrails Desktop is where agents plan, build and verify. This is the whole window, playing by itself.",
    scenes: "Scenes of Specrails Desktop",
    deskHint: "Guided demos with sample data in English.",
  },
  es: {
    lead: "Demo de solo lectura. Vincula Desktop para enviar mensajes o cambiar el estado de una Spec.",
    send: "Enviar a mi ordenador",
    copied: "Enlace copiado",
    tryCompanion: "Abrir Companion",
    deskTitle: "La app completa vive en tu ordenador",
    deskBody: "Specrails Desktop es donde los agentes planifican, construyen y verifican. Esta es la ventana entera, reproduciéndose sola.",
    scenes: "Escenas de Specrails Desktop",
    deskHint: "Demos guiadas con datos de ejemplo en inglés.",
  },
  fr: {
    lead: "Démo en lecture seule. Associez Desktop pour envoyer un message ou changer le statut d’une Spec.",
    send: "Envoyer vers mon ordinateur",
    copied: "Lien copié",
    tryCompanion: "Ouvrir Companion",
    deskTitle: "L’app complète tourne sur votre ordinateur",
    deskBody: "Specrails Desktop est l’endroit où les agents planifient, construisent et vérifient. Voici la fenêtre entière, qui se joue toute seule.",
    scenes: "Scènes de Specrails Desktop",
    deskHint: "Démos guidées avec des données en anglais.",
  },
  de: {
    lead: "Demo mit Lesezugriff. Kopple Desktop für Nachrichten und Statusänderungen.",
    send: "An meinen Computer senden",
    copied: "Link kopiert",
    tryCompanion: "Companion öffnen",
    deskTitle: "Die ganze App läuft auf deinem Computer",
    deskBody: "In Specrails Desktop planen, bauen und prüfen die Agenten. Das ist das ganze Fenster, es läuft von selbst ab.",
    scenes: "Szenen aus Specrails Desktop",
    deskHint: "Geführte Demos mit englischen Beispieldaten.",
  },
  pt: {
    lead: "Demo só de leitura. Emparelhe o Desktop para enviar mensagens ou alterar o estado de uma Spec.",
    send: "Enviar para o meu computador",
    copied: "Link copiado",
    tryCompanion: "Abrir o Companion",
    deskTitle: "O app completo roda no seu computador",
    deskBody: "O Specrails Desktop é onde os agentes planejam, constroem e verificam. Esta é a janela inteira, rodando sozinha.",
    scenes: "Cenas do Specrails Desktop",
    deskHint: "Demos guiadas com dados de exemplo em inglês.",
  },
  it: {
    lead: "Demo in sola lettura. Associa Desktop per inviare messaggi o cambiare lo stato di una Spec.",
    send: "Invia al mio computer",
    copied: "Link copiato",
    tryCompanion: "Apri Companion",
    deskTitle: "L’app completa gira sul tuo computer",
    deskBody: "In Specrails Desktop gli agenti pianificano, costruiscono e verificano. Questa è la finestra intera, che va da sola.",
    scenes: "Scene di Specrails Desktop",
    deskHint: "Demo guidate con dati di esempio in inglese.",
  },
  zh: {
    lead: "演示仅供查看。配对 Desktop 后可发送消息或更改 Spec 状态。",
    send: "发送到我的电脑",
    copied: "链接已复制",
    tryCompanion: "打开 Companion",
    deskTitle: "完整的应用在你的电脑上运行",
    deskBody: "智能体在 Specrails Desktop 中规划、构建和验证。这是完整的窗口，正在自动播放。",
    scenes: "Specrails Desktop 的场景",
    deskHint: "使用英文示例数据的引导演示。",
  },
  ja: {
    lead: "デモは閲覧専用です。送信や Spec の状態変更には Desktop とのペアリングが必要です。",
    send: "パソコンに送る",
    copied: "リンクをコピーしました",
    tryCompanion: "Companion を開く",
    deskTitle: "アプリ本体はパソコンで動きます",
    deskBody: "Specrails Desktop では、エージェントが計画し、実装し、検証します。これはウィンドウ全体の自動再生です。",
    scenes: "Specrails Desktop のシーン",
    deskHint: "英語のサンプルデータを使ったガイド付きデモです。",
  },
};
