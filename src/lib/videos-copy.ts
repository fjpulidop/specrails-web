import { hasScene } from "@/lib/demo-scenes";
import type { LanguageId } from "@/lib/i18n";

/**
 * The Specrails series, as the Learn page lists it. Each episode is a film of the real apps
 * (`src/films/episodes`), loaded when it is played; its title and summary are its own, repeated
 * here so the page can name every episode without loading them (`videos-copy.test.ts` compares).
 */
export const VIDEO_IDS = ["ep0", "ep1", "ep2", "ep3", "ep4", "ep5", "ep6", "ep7", "ep8", "ep9", "ep10"] as const;
export type VideoId = (typeof VIDEO_IDS)[number];

export interface VideoEntry {
  id: VideoId;
  episode: number;
  duration: string;
  /** The scene of the Desktop demo it is played on, and the one that came with what it shows, as its script says. */
  scene: string;
  since?: string;
}

const SERIES: VideoEntry[] = [
  { id: "ep0", episode: 0, duration: "1:30", scene: "day", since: "cloud" },
  { id: "ep1", episode: 1, duration: "1:11", scene: "projects" },
  { id: "ep2", episode: 2, duration: "1:43", scene: "idea", since: "cloud" },
  { id: "ep3", episode: 3, duration: "1:35", scene: "launch" },
  { id: "ep4", episode: 4, duration: "1:51", scene: "deliver" },
  { id: "ep5", episode: 5, duration: "1:39", scene: "launch" },
  { id: "ep6", episode: 6, duration: "1:19", scene: "companion", since: "cloud" },
  { id: "ep7", episode: 7, duration: "1:09", scene: "rails" },
  { id: "ep8", episode: 8, duration: "1:35", scene: "mcp", since: "cloud" },
  { id: "ep9", episode: 9, duration: "1:53", scene: "plugins", since: "cloud" },
  { id: "ep10", episode: 10, duration: "1:56", scene: "cloud" },
];

/** The episodes this site can play, in series order. */
export const VIDEOS: VideoEntry[] = SERIES.filter(({ scene, since = scene }) => hasScene(scene) && hasScene(since));

/** The episode the Learn page opens on: the overview, the series' way in. */
export const FEATURED_EPISODE = 0;

export interface VideosCopy {
  nav: string;
  seoTitle: string;
  eyebrow: string;
  title: string;
  intro: string;
  episode: string;
  play: string;
  /** Puts the embedded player itself into fullscreen. */
  fullscreen: string;
  close: string;
  /** Heading of the episode list under the player. */
  moreEpisodes: string;
  /** "Up next" overlay shown when an embedded episode ends. */
  upNext: string;
  watchNext: string;
  replay: string;
  cancel: string;
  allEpisodes: string;
  /** Countdown before the next episode starts; `{n}` is the seconds left. */
  startsIn: string;
  prevEpisode: string;
  nextEpisode: string;
  videos: Record<VideoId, { title: string; summary: string }>;
}

export const VIDEOS_COPY: Record<LanguageId, VideosCopy> = {
  en: {
    nav: "Learn", seoTitle: "Learn Specrails — short video episodes, one concept at a time",
    eyebrow: "Learn · video series", title: "Learn Specrails, one concept at a time.",
    intro: "Short, visual episodes that show how Specrails works: from the first intent to a reviewed pull request.",
    episode: "Episode", play: "Play episode",
    fullscreen: "Full screen", close: "Close player", moreEpisodes: "More episodes",
    upNext: "Up next", watchNext: "Watch next", replay: "Replay", cancel: "Cancel", allEpisodes: "All episodes",
    startsIn: "Starts in {n} s", prevEpisode: "Previous episode", nextEpisode: "Next episode",
    videos: {
      ep0: { title: "An ordinary morning", summary: "An idea at five to nine. By a quarter past ten it is in." },
      ep1: { title: "Adding a project", summary: "A project is the repositories a piece of work needs. You do not have to know which." },
      ep2: { title: "From the idea to the Intent", summary: "Before anything is built, the two of you agree on what it is." },
      ep3: { title: "Live or on a rail", summary: "The same agent, the same rules. What changes is whether you are there." },
      ep4: { title: "Check, review, deliver", summary: "What has to be true before anything goes out, and what happens afterwards." },
      ep5: { title: "Chains", summary: "When one Spec needs the one before it." },
      ep6: { title: "Companion", summary: "The same work, from the phone." },
      ep7: { title: "When something stops", summary: "An agent that stops and says why is worth more than one that guesses." },
      ep8: { title: "Specrails from your agent", summary: "Whatever the app does, another agent can ask for. Whatever needs you, still does." },
      ep9: { title: "Plugins and Jira", summary: "Bring the work from where your team already writes it down." },
      ep10: { title: "Specrails Cloud", summary: "The same work, from any of your computers." },
    },
  },
  es: {
    nav: "Aprende", seoTitle: "Aprende Specrails — episodios cortos, concepto a concepto",
    eyebrow: "Aprende · serie de vídeos", title: "Aprende Specrails, concepto a concepto.",
    intro: "Episodios cortos y visuales que enseñan cómo funciona Specrails: de la primera intención a una pull request revisada.",
    episode: "Episodio", play: "Reproducir episodio",
    fullscreen: "Pantalla completa", close: "Cerrar reproductor", moreEpisodes: "Más episodios",
    upNext: "A continuación", watchNext: "Ver el siguiente", replay: "Volver a ver", cancel: "Cancelar", allEpisodes: "Todos los episodios",
    startsIn: "Empieza en {n} s", prevEpisode: "Episodio anterior", nextEpisode: "Episodio siguiente",
    videos: {
      ep0: { title: "Una mañana cualquiera", summary: "Una idea a las nueve menos cinco. A las diez y cuarto ya está dentro." },
      ep1: { title: "Añadir un proyecto", summary: "Un proyecto son los repositorios que necesita un trabajo. No hace falta que sepas cuáles." },
      ep2: { title: "De la idea al Intent", summary: "Antes de construir nada, os ponéis de acuerdo en qué es." },
      ep3: { title: "En vivo o en un rail", summary: "El mismo agente, las mismas reglas. Lo que cambia es si estás delante." },
      ep4: { title: "Verificar, revisar y entregar", summary: "Qué tiene que ser verdad antes de que salga nada, y qué pasa después." },
      ep5: { title: "Cadenas", summary: "Cuando una Spec necesita a la anterior." },
      ep6: { title: "Companion", summary: "El mismo trabajo, desde el móvil." },
      ep7: { title: "Cuando algo se para", summary: "Un agente que se para, y dice por qué, vale más que uno que adivina." },
      ep8: { title: "Specrails desde tu agente", summary: "Lo que hace la app, lo puede pedir otro agente. Lo que te necesita a ti, te sigue necesitando." },
      ep9: { title: "Plugins y Jira", summary: "Trae el trabajo desde donde tu equipo ya lo apunta." },
      ep10: { title: "Specrails Cloud", summary: "El mismo trabajo, desde cualquiera de tus ordenadores." },
    },
  },
  fr: {
    nav: "Apprendre", seoTitle: "Apprendre Specrails — de courts épisodes, un concept à la fois",
    eyebrow: "Apprendre · série vidéo", title: "Apprenez Specrails, un concept à la fois.",
    intro: "De courts épisodes visuels qui montrent comment fonctionne Specrails : de la première intention à une pull request relue.",
    episode: "Épisode", play: "Lire l’épisode",
    fullscreen: "Plein écran", close: "Fermer le lecteur", moreEpisodes: "Autres épisodes",
    upNext: "À suivre", watchNext: "Regarder la suite", replay: "Revoir", cancel: "Annuler", allEpisodes: "Tous les épisodes",
    startsIn: "Début dans {n} s", prevEpisode: "Épisode précédent", nextEpisode: "Épisode suivant",
    videos: {
      ep0: { title: "Un matin comme les autres", summary: "Une idée à neuf heures moins cinq. À dix heures et quart, elle est en place." },
      ep1: { title: "Ajouter un projet", summary: "Un projet, ce sont les dépôts dont un travail a besoin. Inutile de savoir lesquels." },
      ep2: { title: "De l’idée à l’Intent", summary: "Avant de construire, vous vous mettez d’accord sur ce qu’il faut faire." },
      ep3: { title: "En direct ou sur un rail", summary: "Le même agent, les mêmes règles. Ce qui change, c’est votre présence." },
      ep4: { title: "Vérifier, relire, livrer", summary: "Ce qui doit être vrai avant toute livraison, et ce qui se passe après." },
      ep5: { title: "Chaînes", summary: "Quand une Spec a besoin de la précédente." },
      ep6: { title: "Companion", summary: "Le même travail, depuis le téléphone." },
      ep7: { title: "Quand quelque chose s’arrête", summary: "Un agent qui s’arrête et dit pourquoi vaut mieux qu’un agent qui devine." },
      ep8: { title: "Specrails depuis votre agent", summary: "Ce que fait l’app, un autre agent peut le demander. Ce qui exige votre accord l’exige toujours." },
      ep9: { title: "Plugins et Jira", summary: "Faites venir le travail de là où votre équipe l’écrit déjà." },
      ep10: { title: "Specrails Cloud", summary: "Le même travail, depuis n’importe lequel de vos ordinateurs." },
    },
  },
  de: {
    nav: "Lernen", seoTitle: "Specrails lernen – kurze Episoden, ein Konzept nach dem anderen",
    eyebrow: "Lernen · Videoreihe", title: "Lerne Specrails, ein Konzept nach dem anderen.",
    intro: "Kurze, visuelle Episoden, die zeigen, wie Specrails funktioniert: von der ersten Absicht bis zum geprüften Pull Request.",
    episode: "Episode", play: "Episode abspielen",
    fullscreen: "Vollbild", close: "Player schließen", moreEpisodes: "Weitere Episoden",
    upNext: "Als Nächstes", watchNext: "Weiterschauen", replay: "Nochmal ansehen", cancel: "Abbrechen", allEpisodes: "Alle Episoden",
    startsIn: "Startet in {n} s", prevEpisode: "Vorherige Episode", nextEpisode: "Nächste Episode",
    videos: {
      ep0: { title: "Ein ganz normaler Morgen", summary: "Eine Idee um fünf vor neun. Um Viertel nach zehn ist sie drin." },
      ep1: { title: "Ein Projekt hinzufügen", summary: "Ein Projekt sind die Repositorys, die eine Aufgabe braucht. Du musst nicht wissen, welche." },
      ep2: { title: "Von der Idee zum Intent", summary: "Bevor etwas gebaut wird, einigt ihr euch darauf, was es ist." },
      ep3: { title: "Live oder auf einem Rail", summary: "Derselbe Agent, dieselben Regeln. Der Unterschied ist, ob du dabei bist." },
      ep4: { title: "Prüfen, reviewen, liefern", summary: "Was stimmen muss, bevor etwas rausgeht, und was danach passiert." },
      ep5: { title: "Ketten", summary: "Wenn eine Spec die davor braucht." },
      ep6: { title: "Companion", summary: "Dieselbe Arbeit, vom Telefon aus." },
      ep7: { title: "Wenn etwas stoppt", summary: "Ein Agent, der anhält und sagt, warum, ist mehr wert als einer, der rät." },
      ep8: { title: "Specrails über deinen Agenten", summary: "Was die App kann, kann auch ein anderer Agent anfordern. Was dich braucht, braucht dich weiterhin." },
      ep9: { title: "Plugins und Jira", summary: "Hol die Arbeit dort ab, wo dein Team sie schon aufschreibt." },
      ep10: { title: "Specrails Cloud", summary: "Dieselbe Arbeit, von jedem deiner Computer aus." },
    },
  },
  pt: {
    nav: "Aprender", seoTitle: "Aprenda Specrails — episódios curtos, um conceito de cada vez",
    eyebrow: "Aprender · série de vídeos", title: "Aprenda Specrails, um conceito de cada vez.",
    intro: "Episódios curtos e visuais que mostram como o Specrails funciona: da primeira intenção a um pull request revisto.",
    episode: "Episódio", play: "Reproduzir episódio",
    fullscreen: "Ecrã inteiro", close: "Fechar leitor", moreEpisodes: "Mais episódios",
    upNext: "A seguir", watchNext: "Ver o próximo", replay: "Ver de novo", cancel: "Cancelar", allEpisodes: "Todos os episódios",
    startsIn: "Começa em {n} s", prevEpisode: "Episódio anterior", nextEpisode: "Próximo episódio",
    videos: {
      ep0: { title: "Uma manhã como as outras", summary: "Uma ideia às cinco para as nove. Às dez e um quarto já está lá dentro." },
      ep1: { title: "Adicionar um projeto", summary: "Um projeto são os repositórios de que um trabalho precisa. Não tem de saber quais." },
      ep2: { title: "Da ideia ao Intent", summary: "Antes de construir algo, você e o agente chegam a acordo sobre o que é." },
      ep3: { title: "Em direto ou num rail", summary: "O mesmo agente, as mesmas regras. O que muda é a sua presença." },
      ep4: { title: "Verificar, rever e entregar", summary: "O que tem de ser verdade antes de algo sair, e o que acontece depois." },
      ep5: { title: "Cadeias", summary: "Quando uma Spec precisa da anterior." },
      ep6: { title: "Companion", summary: "O mesmo trabalho, a partir do telemóvel." },
      ep7: { title: "Quando algo fica parado", summary: "Um agente que para e diz porquê vale mais do que um que adivinha." },
      ep8: { title: "Specrails a partir do seu agente", summary: "O que a app faz, outro agente pode pedir. O que precisa de si, continua a precisar." },
      ep9: { title: "Plugins e Jira", summary: "Traga o trabalho de onde a sua equipa já o escreve." },
      ep10: { title: "Specrails Cloud", summary: "O mesmo trabalho, a partir de qualquer um dos seus computadores." },
    },
  },
  it: {
    nav: "Impara", seoTitle: "Impara Specrails — episodi brevi, un concetto alla volta",
    eyebrow: "Impara · serie video", title: "Impara Specrails, un concetto alla volta.",
    intro: "Episodi brevi e visivi che mostrano come funziona Specrails: dalla prima intenzione a una pull request revisionata.",
    episode: "Episodio", play: "Riproduci episodio",
    fullscreen: "Schermo intero", close: "Chiudi player", moreEpisodes: "Altri episodi",
    upNext: "Prossimo", watchNext: "Guarda il prossimo", replay: "Rivedi", cancel: "Annulla", allEpisodes: "Tutti gli episodi",
    startsIn: "Inizia tra {n} s", prevEpisode: "Episodio precedente", nextEpisode: "Episodio successivo",
    videos: {
      ep0: { title: "Una mattina qualunque", summary: "Un’idea alle nove meno cinque. Alle dieci e un quarto è già nel progetto." },
      ep1: { title: "Aggiungere un progetto", summary: "Un progetto sono i repository che servono a un lavoro. Non serve che tu sappia quali." },
      ep2: { title: "Dall’idea all’Intent", summary: "Prima di costruire qualcosa, ci si mette d’accordo su che cos’è." },
      ep3: { title: "Dal vivo o su un rail", summary: "Lo stesso agente, le stesse regole. Quello che cambia è se ci sei tu." },
      ep4: { title: "Verificare, rivedere, consegnare", summary: "Cosa deve essere vero prima che qualcosa esca, e cosa succede dopo." },
      ep5: { title: "Catene", summary: "Quando una Spec ha bisogno della precedente." },
      ep6: { title: "Companion", summary: "Lo stesso lavoro, dal telefono." },
      ep7: { title: "Quando qualcosa si ferma", summary: "Un agente che si ferma e dice perché vale più di uno che tira a indovinare." },
      ep8: { title: "Specrails dal tuo agente", summary: "Ciò che fa l’app può chiederlo anche un altro agente. Ciò che richiede il tuo sì lo richiede ancora." },
      ep9: { title: "Plugin e Jira", summary: "Porta qui il lavoro da dove il tuo team già lo scrive." },
      ep10: { title: "Specrails Cloud", summary: "Lo stesso lavoro, da uno qualsiasi dei tuoi computer." },
    },
  },
  zh: {
    nav: "学习", seoTitle: "学习 Specrails —— 短视频，一次讲透一个概念",
    eyebrow: "学习 · 视频系列", title: "学习 Specrails，一次讲透一个概念。",
    intro: "简短直观的系列视频，展示 Specrails 如何工作：从最初的意图到经过评审的拉取请求。",
    episode: "第", play: "播放本集",
    fullscreen: "全屏", close: "关闭播放器", moreEpisodes: "更多视频",
    upNext: "接下来", watchNext: "观看下一集", replay: "重播", cancel: "取消", allEpisodes: "全部视频",
    startsIn: "{n} 秒后开始", prevEpisode: "上一集", nextEpisode: "下一集",
    videos: {
      ep0: { title: "平常的一个上午", summary: "差五分九点，有了一个想法。十点一刻，已经合并了。" },
      ep1: { title: "添加项目", summary: "项目，就是一项工作所需要的仓库。你不必知道是哪些。" },
      ep2: { title: "从想法到 Intent", summary: "动手构建之前，你们先说好它到底是什么。" },
      ep3: { title: "实时，还是在 Rail 上", summary: "同一个代理，同样的规则。不同的只是你在不在场。" },
      ep4: { title: "检查、评审、交付", summary: "交付之前，哪些事必须成立；交付之后，又会发生什么。" },
      ep5: { title: "链", summary: "当一个 Spec 需要前一个的时候。" },
      ep6: { title: "Companion", summary: "同一份工作，在手机上继续。" },
      ep7: { title: "当工作停下来时", summary: "会停下来说明原因的代理，胜过一个靠猜的代理。" },
      ep8: { title: "通过你的代理使用 Specrails", summary: "应用能做的，别的代理都可以让它去做。该由你决定的，仍然由你决定。" },
      ep9: { title: "插件与 Jira", summary: "你的团队把工作写在哪里，就从哪里带过来。" },
      ep10: { title: "Specrails Cloud", summary: "同一份工作，在你的任何一台电脑上都能继续。" },
    },
  },
  ja: {
    nav: "学ぶ", seoTitle: "Specrails を学ぶ — 短いエピソードで、一つずつ",
    eyebrow: "学ぶ · 動画シリーズ", title: "Specrails を、一つずつ学ぶ。",
    intro: "Specrails の仕組みを短くビジュアルに紹介するエピソード集。最初の意図からレビュー済みのプルリクエストまで。",
    episode: "第", play: "エピソードを再生",
    fullscreen: "全画面", close: "プレーヤーを閉じる", moreEpisodes: "ほかのエピソード",
    upNext: "次はこちら", watchNext: "次を見る", replay: "もう一度見る", cancel: "キャンセル", allEpisodes: "すべてのエピソード",
    startsIn: "{n}秒後に開始", prevEpisode: "前のエピソード", nextEpisode: "次のエピソード",
    videos: {
      ep0: { title: "いつもの朝", summary: "9時5分前に浮かんだアイデア。10時過ぎには、もう取り込まれています。" },
      ep1: { title: "プロジェクトを追加する", summary: "プロジェクトとは、ある仕事に必要なリポジトリの集まりです。どれが必要か、知らなくてもかまいません。" },
      ep2: { title: "アイデアから Intent へ", summary: "何かを作り始める前に、それが何なのかを二人で決めます。" },
      ep3: { title: "ライブか、レールか", summary: "同じエージェント、同じルール。違うのは、あなたがそこにいるかどうかです。" },
      ep4: { title: "検証、レビュー、納品", summary: "世に出す前に何が成り立っているべきか。そして、その後に何が起きるのか。" },
      ep5: { title: "チェーン", summary: "ある Spec が、その前の Spec を必要とするとき。" },
      ep6: { title: "Companion", summary: "同じ仕事を、スマートフォンから。" },
      ep7: { title: "何かが止まったとき", summary: "推測で進むエージェントより、止まって理由を伝えるエージェントのほうが頼りになります。" },
      ep8: { title: "あなたのエージェントから Specrails\u00a0を", summary: "アプリにできることは、別のエージェントからも頼めます。あなたの判断が必要なことは、これまでどおりあなたが決めます。" },
      ep9: { title: "プラグインと Jira", summary: "チームがいつも仕事を書いている場所から、そのまま持ってきます。" },
      ep10: { title: "Specrails Cloud", summary: "同じ仕事を、どのコンピューターからでも。" },
    },
  },
};

/** "Episode 0" / "第 0 集" / "第0話" depending on the language. */
export function episodeLabel(languageId: LanguageId, copy: VideosCopy, n: number): string {
  if (languageId === "zh") return `第 ${n} 集`;
  if (languageId === "ja") return `第${n}話`;
  return `${copy.episode} ${n}`;
}
