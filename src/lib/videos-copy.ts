import type { LanguageId } from "@/lib/i18n";

/**
 * The Specrails video series. Episodes are self-contained HTML players under
 * `public/videos/` (canvas animation + synthesized music) that take `?lang=`
 * for any of the eight site languages. Upcoming episodes are listed so the
 * page reads as a series.
 */
export const VIDEO_IDS = ["ep0", "ep1", "ep2", "ep3", "ep4", "ep5", "ep6"] as const;
export type VideoId = (typeof VIDEO_IDS)[number];

export interface VideoEntry {
  id: VideoId;
  episode: number;
  /** Player path under `public/`; absent while the episode is in production. */
  src?: string;
  duration?: string;
}

/**
 * In series order. `id` names the player file (`specrails-<id>.html`), which
 * keeps its name when episodes are renumbered; `episode` is the number shown
 * and the one the player posts when it ends.
 */
export const VIDEOS: VideoEntry[] = [
  { id: "ep0", episode: 0, src: "/videos/specrails-ep0.html", duration: "1:20" },
  { id: "ep6", episode: 1, src: "/videos/specrails-ep6.html", duration: "1:23" },
  { id: "ep1", episode: 2, src: "/videos/specrails-ep1.html", duration: "1:25" },
  { id: "ep2", episode: 3, src: "/videos/specrails-ep2.html", duration: "1:24" },
  { id: "ep3", episode: 4, src: "/videos/specrails-ep3.html", duration: "1:24" },
  { id: "ep4", episode: 5, src: "/videos/specrails-ep4.html", duration: "1:24" },
  { id: "ep5", episode: 6, src: "/videos/specrails-ep5.html", duration: "1:30" },
];

/** The episode the Learn page opens on: the teaser, the series' way in. */
export const FEATURED_EPISODE = 0;

export interface VideosCopy {
  nav: string;
  seoTitle: string;
  eyebrow: string;
  title: string;
  intro: string;
  episode: string;
  play: string;
  playHint: string;
  /** Puts the embedded player itself into fullscreen. */
  fullscreen: string;
  close: string;
  comingSoon: string;
  /** Heading of the episode list under the player. */
  moreEpisodes: string;
  playerTitle: string;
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
    episode: "Episode", play: "Play episode", playHint: "Press play inside the player to start it with music.",
    fullscreen: "Full screen", close: "Close player", comingSoon: "Coming soon", moreEpisodes: "More episodes", playerTitle: "Video player",
    upNext: "Up next", watchNext: "Watch next", replay: "Replay", cancel: "Cancel", allEpisodes: "All episodes",
    startsIn: "Starts in {n} s", prevEpisode: "Previous episode", nextEpisode: "Next episode",
    videos: {
      ep0: { title: "Specrails in 80 seconds", summary: "The teaser: intents, specs, rails, loops, multi-provider, observability and MCP." },
      ep1: { title: "Intent → Delegate, in depth", summary: "From a conversation to an agreed intent, an isolated build and a spec to review." },
      ep2: { title: "Loops that verify", summary: "How Implement plans, builds, verifies and decides when it is done — and how to design your own." },
      ep3: { title: "Specrails over MCP", summary: "Drive missions, rails and deliveries from Claude or Codex without opening the app." },
      ep4: { title: "Plugins", summary: "Extend Specrails with plugins for your stack and workflow." },
      ep5: { title: "Companion", summary: "Decide, steer and recover your missions from your phone." },
      ep6: { title: "Add a project", summary: "Three ways in: talk it through in a mission, bring an existing repository, or build a new project from an idea." },
    },
  },
  es: {
    nav: "Aprende", seoTitle: "Aprende Specrails — episodios cortos, concepto a concepto",
    eyebrow: "Aprende · serie de vídeos", title: "Aprende Specrails, concepto a concepto.",
    intro: "Episodios cortos y visuales que enseñan cómo funciona Specrails: de la primera intención a un pull request revisado.",
    episode: "Episodio", play: "Reproducir episodio", playHint: "Pulsa play dentro del reproductor para verlo con música.",
    fullscreen: "Pantalla completa", close: "Cerrar reproductor", comingSoon: "Próximamente", moreEpisodes: "Más episodios", playerTitle: "Reproductor de vídeo",
    upNext: "A continuación", watchNext: "Ver el siguiente", replay: "Volver a ver", cancel: "Cancelar", allEpisodes: "Todos los episodios",
    startsIn: "Empieza en {n} s", prevEpisode: "Episodio anterior", nextEpisode: "Episodio siguiente",
    videos: {
      ep0: { title: "Specrails en 80 segundos", summary: "El teaser: intents, specs, raíles, loops, multi-proveedor, observabilidad y MCP." },
      ep1: { title: "Intent → Delegate, en profundidad", summary: "De una conversación a una intención acordada, una construcción aislada y una spec para revisar." },
      ep2: { title: "Loops que verifican", summary: "Cómo Implement planifica, construye, verifica y decide cuándo ha terminado, y cómo diseñar los tuyos." },
      ep3: { title: "Specrails por MCP", summary: "Controla misiones, raíles y entregas desde Claude o Codex sin abrir la app." },
      ep4: { title: "Plugins", summary: "Amplía Specrails con plugins para tu stack y tu forma de trabajar." },
      ep5: { title: "Companion", summary: "Decide, guía y recupera tus misiones desde el móvil." },
      ep6: { title: "Añade un proyecto", summary: "Tres caminos: háblalo en una misión, trae un repositorio que ya tienes o crea un proyecto nuevo desde una idea." },
    },
  },
  fr: {
    nav: "Apprendre", seoTitle: "Apprendre Specrails — de courts épisodes, un concept à la fois",
    eyebrow: "Apprendre · série vidéo", title: "Apprenez Specrails, un concept à la fois.",
    intro: "De courts épisodes visuels qui montrent comment fonctionne Specrails : de la première intention à une pull request relue.",
    episode: "Épisode", play: "Lire l’épisode", playHint: "Appuyez sur lecture dans le lecteur pour le lancer avec la musique.",
    fullscreen: "Plein écran", close: "Fermer le lecteur", comingSoon: "Bientôt", moreEpisodes: "Autres épisodes", playerTitle: "Lecteur vidéo",
    upNext: "À suivre", watchNext: "Regarder la suite", replay: "Revoir", cancel: "Annuler", allEpisodes: "Tous les épisodes",
    startsIn: "Début dans {n} s", prevEpisode: "Épisode précédent", nextEpisode: "Épisode suivant",
    videos: {
      ep0: { title: "Specrails en 80 secondes", summary: "Le teaser : intentions, specs, rails, loops, multi-fournisseur, observabilité et MCP." },
      ep1: { title: "Intent → Delegate, en profondeur", summary: "D’une conversation à une intention validée, une construction isolée et une spec à relire." },
      ep2: { title: "Des loops qui vérifient", summary: "Comment Implement planifie, construit, vérifie et sait quand s’arrêter — et comment créer les vôtres." },
      ep3: { title: "Specrails via MCP", summary: "Pilotez missions, rails et livraisons depuis Claude ou Codex sans ouvrir l’app." },
      ep4: { title: "Plugins", summary: "Étendez Specrails avec des plugins pour votre stack et vos usages." },
      ep5: { title: "Companion", summary: "Décidez, guidez et relancez vos missions depuis votre mobile." },
      ep6: { title: "Ajouter un projet", summary: "Trois façons : en discuter dans une mission, apporter un dépôt existant ou créer un projet à partir d’une idée." },
    },
  },
  de: {
    nav: "Lernen", seoTitle: "Specrails lernen — kurze Episoden, ein Konzept nach dem anderen",
    eyebrow: "Lernen · Videoreihe", title: "Lerne Specrails, ein Konzept nach dem anderen.",
    intro: "Kurze, visuelle Episoden, die zeigen, wie Specrails funktioniert: von der ersten Absicht bis zum geprüften Pull Request.",
    episode: "Episode", play: "Episode abspielen", playHint: "Drück im Player auf Play, um sie mit Musik zu starten.",
    fullscreen: "Vollbild", close: "Player schließen", comingSoon: "Demnächst", moreEpisodes: "Weitere Episoden", playerTitle: "Videoplayer",
    upNext: "Als Nächstes", watchNext: "Weiterschauen", replay: "Nochmal ansehen", cancel: "Abbrechen", allEpisodes: "Alle Episoden",
    startsIn: "Startet in {n} s", prevEpisode: "Vorherige Episode", nextEpisode: "Nächste Episode",
    videos: {
      ep0: { title: "Specrails in 80 Sekunden", summary: "Der Teaser: Intents, Specs, Rails, Loops, Multi-Anbieter, Observability und MCP." },
      ep1: { title: "Intent → Delegate im Detail", summary: "Vom Gespräch zur vereinbarten Absicht, einem isolierten Build und einer Spec zum Prüfen." },
      ep2: { title: "Loops, die prüfen", summary: "Wie Implement plant, baut, prüft und entscheidet, wann es fertig ist — und wie du eigene Loops baust." },
      ep3: { title: "Specrails über MCP", summary: "Steuere Missionen, Rails und Lieferungen aus Claude oder Codex, ohne die App zu öffnen." },
      ep4: { title: "Plugins", summary: "Erweitere Specrails mit Plugins für deinen Stack und Workflow." },
      ep5: { title: "Companion", summary: "Entscheide, steuere und rette deine Missionen vom Handy aus." },
      ep6: { title: "Ein Projekt hinzufügen", summary: "Drei Wege: in einer Mission besprechen, ein bestehendes Repository einbinden oder aus einer Idee ein neues Projekt bauen." },
    },
  },
  pt: {
    nav: "Aprender", seoTitle: "Aprenda Specrails — episódios curtos, um conceito de cada vez",
    eyebrow: "Aprender · série de vídeos", title: "Aprenda Specrails, um conceito de cada vez.",
    intro: "Episódios curtos e visuais que mostram como o Specrails funciona: da primeira intenção a um pull request revisado.",
    episode: "Episódio", play: "Reproduzir episódio", playHint: "Aperte play dentro do player para assistir com música.",
    fullscreen: "Tela cheia", close: "Fechar player", comingSoon: "Em breve", moreEpisodes: "Mais episódios", playerTitle: "Player de vídeo",
    upNext: "A seguir", watchNext: "Assistir ao próximo", replay: "Ver de novo", cancel: "Cancelar", allEpisodes: "Todos os episódios",
    startsIn: "Começa em {n} s", prevEpisode: "Episódio anterior", nextEpisode: "Próximo episódio",
    videos: {
      ep0: { title: "Specrails em 80 segundos", summary: "O teaser: intenções, specs, trilhos, loops, multiprovedor, observabilidade e MCP." },
      ep1: { title: "Intent → Delegate, em profundidade", summary: "De uma conversa a uma intenção combinada, um build isolado e uma spec para revisar." },
      ep2: { title: "Loops que verificam", summary: "Como o Implement planeja, constrói, verifica e decide quando terminou — e como criar os seus." },
      ep3: { title: "Specrails via MCP", summary: "Controle missões, trilhos e entregas pelo Claude ou Codex sem abrir o app." },
      ep4: { title: "Plugins", summary: "Amplie o Specrails com plugins para sua stack e seu fluxo." },
      ep5: { title: "Companion", summary: "Decida, guie e recupere suas missões pelo celular." },
      ep6: { title: "Adicione um projeto", summary: "Três caminhos: converse numa missão, traga um repositório existente ou crie um projeto novo a partir de uma ideia." },
    },
  },
  it: {
    nav: "Impara", seoTitle: "Impara Specrails — episodi brevi, un concetto alla volta",
    eyebrow: "Impara · serie video", title: "Impara Specrails, un concetto alla volta.",
    intro: "Episodi brevi e visivi che mostrano come funziona Specrails: dalla prima intenzione a una pull request revisionata.",
    episode: "Episodio", play: "Riproduci episodio", playHint: "Premi play nel player per avviarlo con la musica.",
    fullscreen: "Schermo intero", close: "Chiudi player", comingSoon: "Prossimamente", moreEpisodes: "Altri episodi", playerTitle: "Player video",
    upNext: "Prossimo", watchNext: "Guarda il prossimo", replay: "Rivedi", cancel: "Annulla", allEpisodes: "Tutti gli episodi",
    startsIn: "Inizia tra {n} s", prevEpisode: "Episodio precedente", nextEpisode: "Episodio successivo",
    videos: {
      ep0: { title: "Specrails in 80 secondi", summary: "Il teaser: intenzioni, spec, binari, loop, multi-provider, osservabilità e MCP." },
      ep1: { title: "Intent → Delegate, in dettaglio", summary: "Da una conversazione a un’intenzione concordata, una build isolata e una spec da revisionare." },
      ep2: { title: "Loop che verificano", summary: "Come Implement pianifica, costruisce, verifica e capisce quando ha finito — e come crearne di tuoi." },
      ep3: { title: "Specrails via MCP", summary: "Guida missioni, binari e consegne da Claude o Codex senza aprire l’app." },
      ep4: { title: "Plugin", summary: "Estendi Specrails con plugin per il tuo stack e il tuo flusso." },
      ep5: { title: "Companion", summary: "Decidi, guida e recupera le tue missioni dal telefono." },
      ep6: { title: "Aggiungi un progetto", summary: "Tre strade: parlane in una missione, porta un repository esistente o crea un progetto nuovo da un’idea." },
    },
  },
  zh: {
    nav: "学习", seoTitle: "学习 Specrails —— 短视频，一次讲透一个概念",
    eyebrow: "学习 · 视频系列", title: "学习 Specrails，一次讲透一个概念。",
    intro: "简短直观的系列视频，展示 Specrails 如何工作：从最初的意图到经过审查的 Pull Request。",
    episode: "第", play: "播放本集", playHint: "在播放器内点击播放，即可配乐观看。",
    fullscreen: "全屏", close: "关闭播放器", comingSoon: "即将推出", moreEpisodes: "更多剧集", playerTitle: "视频播放器",
    upNext: "接下来", watchNext: "观看下一集", replay: "重播", cancel: "取消", allEpisodes: "全部剧集",
    startsIn: "{n} 秒后开始", prevEpisode: "上一集", nextEpisode: "下一集",
    videos: {
      ep0: { title: "80 秒了解 Specrails", summary: "预告片：意图、规格、轨道、循环、多提供商、可观测性与 MCP。" },
      ep1: { title: "Intent → Delegate 深度解析", summary: "从一次对话到达成一致的意图、隔离构建以及待审查的规格。" },
      ep2: { title: "会自我验证的循环", summary: "Implement 如何规划、构建、验证并判断何时完成，以及如何设计你自己的循环。" },
      ep3: { title: "通过 MCP 使用 Specrails", summary: "无需打开应用，就能在 Claude 或 Codex 中驱动任务、轨道和交付。" },
      ep4: { title: "插件", summary: "用插件扩展 Specrails，适配你的技术栈与工作流。" },
      ep5: { title: "Companion", summary: "在手机上决策、引导和恢复你的任务。" },
      ep6: { title: "添加项目", summary: "三种方式：在任务中聊清楚、接入已有仓库，或从一个想法创建新项目。" },
    },
  },
  ja: {
    nav: "学ぶ", seoTitle: "Specrails を学ぶ — 短いエピソードで、ひとつずつ",
    eyebrow: "学ぶ · 動画シリーズ", title: "Specrails を、ひとつずつ学ぶ。",
    intro: "Specrails の仕組みを短くビジュアルに紹介するエピソード集。最初の意図からレビュー済みのプルリクエストまで。",
    episode: "第", play: "エピソードを再生", playHint: "プレーヤー内の再生ボタンを押すと音楽付きで始まります。",
    fullscreen: "全画面", close: "プレーヤーを閉じる", comingSoon: "近日公開", moreEpisodes: "ほかのエピソード", playerTitle: "動画プレーヤー",
    upNext: "次はこちら", watchNext: "次を見る", replay: "もう一度見る", cancel: "キャンセル", allEpisodes: "すべてのエピソード",
    startsIn: "{n}秒後に開始", prevEpisode: "前のエピソード", nextEpisode: "次のエピソード",
    videos: {
      ep0: { title: "80秒でわかる Specrails", summary: "ティーザー：Intent、スペック、レール、ループ、マルチプロバイダー、可観測性、MCP。" },
      ep1: { title: "Intent → Delegate を深掘り", summary: "会話から合意した意図、隔離されたビルド、レビュー用スペックまで。" },
      ep2: { title: "検証するループ", summary: "Implement が計画・構築・検証し、完了を判断する仕組みと、独自ループの作り方。" },
      ep3: { title: "MCP で使う Specrails", summary: "アプリを開かずに、Claude や Codex からミッション・レール・デリバリーを操作。" },
      ep4: { title: "プラグイン", summary: "プラグインで Specrails を自分のスタックやワークフローに合わせて拡張。" },
      ep5: { title: "Companion", summary: "スマホからミッションを判断・指示・復旧。" },
      ep6: { title: "プロジェクトを追加", summary: "3つの方法：ミッションで相談する、既存のリポジトリを使う、アイデアから新しいプロジェクトを作る。" },
    },
  },
};

/** "Episode 0" / "第 0 集" / "第0話" depending on the language. */
export function episodeLabel(languageId: LanguageId, copy: VideosCopy, n: number): string {
  if (languageId === "zh") return `第 ${n} 集`;
  if (languageId === "ja") return `第${n}話`;
  return `${copy.episode} ${n}`;
}
