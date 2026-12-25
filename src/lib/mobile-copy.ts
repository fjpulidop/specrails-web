import type { LanguageId } from "@/lib/i18n";

/** Copy of the landing on a phone: Companion first, and Desktop as what it commands. */
export interface MobileCopy {
  /** Under the headline: where the work runs and what the phone is for. */
  lead: string;
  /** Desktop cannot be installed on a phone: take the link to the computer. */
  send: string;
  copied: string;
  tryCompanion: string;
  /** Loads the apps, which a phone does not do by itself: they weigh a few megabytes. */
  openHere: string;
  deskTitle: string;
  deskBody: string;
  /** Accessible name of the choice of film. */
  scenes: string;
  deskHint: string;
  /** To the Learn series. */
  allFilms: string;
}

export const MOBILE_COPY: Record<LanguageId, MobileCopy> = {
  en: {
    lead: "Specrails works on your computer. From your phone, you decide with Companion.",
    send: "Send to my computer",
    copied: "Link copied",
    tryCompanion: "Open Companion",
    deskTitle: "The full app runs on your computer",
    deskBody: "Specrails Desktop is where the agents work. These are short films of the app itself, in your language.",
    scenes: "Scenes of Specrails Desktop",
    deskHint: "On your computer you can click all of it.",
    openHere: "Try Companion here",
    allFilms: "See the whole series",
  },
  es: {
    lead: "Specrails trabaja en tu ordenador. Desde el móvil, tú decides con Companion.",
    send: "Enviar a mi ordenador",
    copied: "Enlace copiado",
    tryCompanion: "Abrir Companion",
    deskTitle: "La app completa vive en tu ordenador",
    deskBody: "Specrails Desktop es donde trabajan los agentes. Esto son películas cortas de la propia aplicación, en tu idioma.",
    scenes: "Escenas de Specrails Desktop",
    deskHint: "En tu ordenador puedes tocarlo todo.",
    openHere: "Probar Companion aquí",
    allFilms: "Ver la serie completa",
  },
  fr: {
    lead: "Specrails travaille sur votre ordinateur. Depuis votre téléphone, vous décidez avec Companion.",
    send: "Envoyer vers mon ordinateur",
    copied: "Lien copié",
    tryCompanion: "Ouvrir Companion",
    deskTitle: "L’app complète tourne sur votre ordinateur",
    deskBody: "Specrails Desktop est l’endroit où travaillent les agents. Voici de courts films de l’application elle-même, dans votre langue.",
    scenes: "Scènes de Specrails Desktop",
    deskHint: "Sur votre ordinateur, tout est cliquable.",
    openHere: "Essayer Companion ici",
    allFilms: "Voir toute la série",
  },
  de: {
    lead: "Specrails arbeitet auf deinem Computer. Vom Telefon aus entscheidest du mit Companion.",
    send: "An meinen Computer senden",
    copied: "Link kopiert",
    tryCompanion: "Companion öffnen",
    deskTitle: "Die ganze App läuft auf deinem Computer",
    deskBody: "In Specrails Desktop arbeiten die Agenten. Das sind kurze Filme der App selbst, in deiner Sprache.",
    scenes: "Szenen aus Specrails Desktop",
    deskHint: "Am Computer kannst du alles anklicken.",
    openHere: "Companion hier ausprobieren",
    allFilms: "Die ganze Serie ansehen",
  },
  pt: {
    lead: "O Specrails trabalha no seu computador. Pelo celular, você decide com o Companion.",
    send: "Enviar para o meu computador",
    copied: "Link copiado",
    tryCompanion: "Abrir o Companion",
    deskTitle: "O app completo roda no seu computador",
    deskBody: "O Specrails Desktop é onde os agentes trabalham. Estes são filmes curtos do próprio aplicativo, no seu idioma.",
    scenes: "Cenas do Specrails Desktop",
    deskHint: "No computador, dá para clicar em tudo.",
    openHere: "Experimentar o Companion aqui",
    allFilms: "Ver a série completa",
  },
  it: {
    lead: "Specrails lavora sul tuo computer. Dal telefono decidi tu, con Companion.",
    send: "Invia al mio computer",
    copied: "Link copiato",
    tryCompanion: "Apri Companion",
    deskTitle: "L’app completa gira sul tuo computer",
    deskBody: "In Specrails Desktop lavorano gli agenti. Questi sono brevi filmati dell’app stessa, nella tua lingua.",
    scenes: "Scene di Specrails Desktop",
    deskHint: "Sul computer puoi cliccare tutto.",
    openHere: "Prova Companion qui",
    allFilms: "Guarda tutta la serie",
  },
  zh: {
    lead: "Specrails 在你的电脑上工作，你在手机上用 Companion 做决定。",
    send: "发送到我的电脑",
    copied: "链接已复制",
    tryCompanion: "打开 Companion",
    deskTitle: "完整的应用在你的电脑上运行",
    deskBody: "代理在 Specrails Desktop 中工作。这里是用你的语言播放的应用短片。",
    scenes: "Specrails Desktop 的场景",
    deskHint: "在电脑上，一切都可以点击。",
    openHere: "在这里试用 Companion",
    allFilms: "观看完整系列",
  },
  ja: {
    lead: "Specrails はコンピューターで作業し、あなたはスマートフォンの Companion で判断します。",
    send: "コンピューターに送る",
    copied: "リンクをコピーしました",
    tryCompanion: "Companion を開く",
    deskTitle: "アプリ本体はコンピューターで動きます",
    deskBody: "エージェントが働くのは Specrails Desktop です。これはアプリそのものを、あなたの言語で見せる短い映像です。",
    scenes: "Specrails Desktop のシーン",
    deskHint: "コンピューターではすべて操作できます。",
    openHere: "ここで Companion を試す",
    allFilms: "シリーズをすべて見る",
  },
};
