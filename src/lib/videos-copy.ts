import type { LanguageId } from "@/lib/i18n";

/**
 * The Specrails video series. Episodes are self-contained HTML players under
 * `public/videos/` (canvas animation + a recorded score) that take `?lang=`
 * for any of the eight site languages. Upcoming episodes are listed so the
 * page reads as a series.
 */
export const VIDEO_IDS = ["ep0", "ep1", "ep2", "ep3", "ep4", "ep5", "ep6", "ep7", "ep8", "ep9"] as const;
export type VideoId = (typeof VIDEO_IDS)[number];

export interface VideoEntry {
  id: VideoId;
  episode: number;
  /** Player path under `public/`; absent while the episode is in production. */
  src?: string;
  duration?: string;
}

/** In series order. `id` names the player file (`specrails-<id>.html`) and its music (`specrails-<id>-music.m4a`). */
export const VIDEOS: VideoEntry[] = [
  { id: "ep0", episode: 0, src: "/videos/specrails-ep0.html", duration: "2:20" },
  { id: "ep1", episode: 1, src: "/videos/specrails-ep1.html", duration: "2:01" },
  { id: "ep2", episode: 2, src: "/videos/specrails-ep2.html", duration: "2:05" },
  { id: "ep3", episode: 3, src: "/videos/specrails-ep3.html", duration: "2:11" },
  { id: "ep4", episode: 4, src: "/videos/specrails-ep4.html", duration: "2:35" },
  { id: "ep5", episode: 5, src: "/videos/specrails-ep5.html", duration: "2:08" },
  { id: "ep6", episode: 6, src: "/videos/specrails-ep6.html", duration: "2:48" },
  { id: "ep7", episode: 7, src: "/videos/specrails-ep7.html", duration: "2:17" },
  { id: "ep8", episode: 8, src: "/videos/specrails-ep8.html", duration: "2:38" },
  { id: "ep9", episode: 9, src: "/videos/specrails-ep9.html", duration: "2:40" },
];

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
      ep0: { title: "Meet Specrails", summary: "A bug, from a sentence to a reviewed pull request, even when the engine runs out halfway." },
      ep1: { title: "Add a project", summary: "Two ways to start: talk it through in a mission, or build something new from an idea." },
      ep2: { title: "Intent: agree first, then build", summary: "Say the problem, agree what it means, build it together and hand it off as a spec." },
      ep3: { title: "Loops that verify", summary: "Make your own loop from a template, set its limits and watch it fix what fails." },
      ep4: { title: "Specrails over MCP", summary: "Ask from your own assistant: Specrails does the work and waits for your yes." },
      ep5: { title: "Plugins", summary: "Connect Jira once, and your team’s tickets become specs on your board." },
      ep6: { title: "Companion", summary: "See the run, review it and open the pull request from your phone." },
      ep7: { title: "Review and merge", summary: "Read the changes, ask for a fix, choose how it goes in and keep the pull request green." },
      ep8: { title: "When something fails", summary: "A run stops: why it stopped, how to carry on, and what is never lost." },
      ep9: { title: "Several specs at once", summary: "Fill your rails, launch them all and let the inbox say what needs you." },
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
      ep0: { title: "Conoce Specrails", summary: "Un error, de una frase a un pull request revisado, aunque el motor se agote a medias." },
      ep1: { title: "Añade un proyecto", summary: "Dos formas de empezar: hablarlo en una misión o crear algo nuevo desde una idea." },
      ep2: { title: "Intent: primero acordar, luego construir", summary: "Cuenta el problema, acuerda qué significa, constrúyelo acompañado y entrégalo como spec." },
      ep3: { title: "Loops que verifican", summary: "Crea tu propio loop desde una plantilla, ponle límites y mira cómo arregla lo que falla." },
      ep4: { title: "Specrails por MCP", summary: "Pídelo desde tu asistente: Specrails hace el trabajo y espera tu sí." },
      ep5: { title: "Plugins", summary: "Conecta Jira una vez y los tickets de tu equipo serán specs en tu tablero." },
      ep6: { title: "Companion", summary: "Mira la ejecución, revísala y abre el pull request desde el móvil." },
      ep7: { title: "Revisar y fusionar", summary: "Lee los cambios, pide un arreglo, decide cómo entra y mantén el pull request en verde." },
      ep8: { title: "Cuando algo falla", summary: "Una ejecución se para: por qué, cómo seguir y qué no se pierde nunca." },
      ep9: { title: "Varias specs a la vez", summary: "Llena los rails, lánzalos todos y deja que la bandeja te diga qué te necesita." },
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
      ep0: { title: "Découvrir Specrails", summary: "Un bug, d’une simple phrase à une pull request relue, même quand le moteur s’épuise en route." },
      ep1: { title: "Ajouter un projet", summary: "Deux façons de commencer : en parler dans une mission, ou créer du neuf à partir d’une idée." },
      ep2: { title: "Intent : s’accorder, puis construire", summary: "Dites le problème, accordez-vous sur son sens, construisez ensemble et transmettez une spec." },
      ep3: { title: "Des loops qui vérifient", summary: "Créez votre loop à partir d’un modèle, fixez ses limites et regardez-le corriger ce qui échoue." },
      ep4: { title: "Specrails via MCP", summary: "Demandez depuis votre assistant : Specrails fait le travail et attend votre accord." },
      ep5: { title: "Plugins", summary: "Connectez Jira une fois : les tickets de votre équipe deviennent des specs sur votre tableau." },
      ep6: { title: "Companion", summary: "Suivez l’exécution, relisez-la et ouvrez la pull request depuis votre téléphone." },
      ep7: { title: "Relire et fusionner", summary: "Lisez les changements, demandez une correction, choisissez la suite et gardez la pull request au vert." },
      ep8: { title: "Quand quelque chose échoue", summary: "Une exécution s’arrête : pourquoi, comment continuer, et ce qui n’est jamais perdu." },
      ep9: { title: "Plusieurs specs à la fois", summary: "Remplissez vos rails, lancez-les tous et laissez la boîte de réception vous dire ce qui vous attend." },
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
      ep0: { title: "Specrails kennenlernen", summary: "Ein Fehler, vom ersten Satz bis zum geprüften Pull Request – auch wenn die Engine unterwegs ausfällt." },
      ep1: { title: "Ein Projekt hinzufügen", summary: "Zwei Wege: in einer Mission besprechen oder aus einer Idee etwas Neues bauen." },
      ep2: { title: "Intent: erst einigen, dann bauen", summary: "Nenne das Problem, einigt euch, baut es gemeinsam und übergib es als Spec." },
      ep3: { title: "Loops, die prüfen", summary: "Baue aus einer Vorlage deinen eigenen Loop, setze Grenzen und sieh zu, wie er Fehler behebt." },
      ep4: { title: "Specrails über MCP", summary: "Frag aus deinem Assistenten: Specrails erledigt die Arbeit und wartet auf dein Ja." },
      ep5: { title: "Plugins", summary: "Jira einmal verbinden, und die Tickets deines Teams werden Specs auf deinem Board." },
      ep6: { title: "Companion", summary: "Den Lauf ansehen, prüfen und den Pull Request öffnen – vom Handy aus." },
      ep7: { title: "Prüfen und mergen", summary: "Änderungen lesen, nachbessern lassen, über den Weg entscheiden und den Pull Request grün halten." },
      ep8: { title: "Wenn etwas fehlschlägt", summary: "Ein Lauf stoppt: warum, wie es weitergeht und was nie verloren geht." },
      ep9: { title: "Mehrere Specs auf einmal", summary: "Fülle deine Rails, starte alle und lass dir vom Posteingang sagen, was dich braucht." },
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
      ep0: { title: "Conheça o Specrails", summary: "Um erro, de uma frase a um pull request revisto, mesmo quando o motor se esgota a meio." },
      ep1: { title: "Adicione um projeto", summary: "Duas formas de começar: conversar numa missão ou criar algo novo a partir de uma ideia." },
      ep2: { title: "Intent: primeiro acordar, depois construir", summary: "Diga o problema, acorde o que significa, construa em conjunto e entregue como spec." },
      ep3: { title: "Loops que verificam", summary: "Crie o seu loop a partir de um modelo, defina limites e veja-o corrigir o que falha." },
      ep4: { title: "Specrails via MCP", summary: "Peça a partir do seu assistente: o Specrails faz o trabalho e espera pelo seu sim." },
      ep5: { title: "Plugins", summary: "Ligue o Jira uma vez e os tickets da equipa tornam-se specs no seu quadro." },
      ep6: { title: "Companion", summary: "Veja a execução, reveja-a e abra o pull request a partir do telemóvel." },
      ep7: { title: "Rever e fundir", summary: "Leia as alterações, peça uma correção, decida como entra e mantenha o pull request verde." },
      ep8: { title: "Quando algo falha", summary: "Uma execução para: porquê, como continuar e o que nunca se perde." },
      ep9: { title: "Várias specs ao mesmo tempo", summary: "Encha os rails, lance-os todos e deixe a caixa de entrada dizer o que precisa de si." },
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
      ep0: { title: "Scopri Specrails", summary: "Un bug, da una frase a una pull request revisionata, anche se il motore si esaurisce a metà." },
      ep1: { title: "Aggiungi un progetto", summary: "Due modi per iniziare: parlarne in una missione o creare qualcosa di nuovo da un’idea." },
      ep2: { title: "Intent: prima l’accordo, poi il codice", summary: "Racconta il problema, accordati sul senso, costruiscilo insieme e consegnalo come spec." },
      ep3: { title: "Loop che verificano", summary: "Crea il tuo loop da un modello, imposta i limiti e guardalo correggere ciò che fallisce." },
      ep4: { title: "Specrails via MCP", summary: "Chiedi dal tuo assistente: Specrails fa il lavoro e aspetta il tuo sì." },
      ep5: { title: "Plugin", summary: "Collega Jira una volta e i ticket del team diventano spec sulla tua board." },
      ep6: { title: "Companion", summary: "Guarda l’esecuzione, revisionala e apri la pull request dal telefono." },
      ep7: { title: "Revisionare e unire", summary: "Leggi le modifiche, chiedi una correzione, scegli come procedere e tieni verde la pull request." },
      ep8: { title: "Quando qualcosa fallisce", summary: "Un’esecuzione si ferma: perché, come continuare e cosa non si perde mai." },
      ep9: { title: "Più spec insieme", summary: "Riempi i rail, avviali tutti e lascia che la posta in arrivo ti dica cosa ti aspetta." },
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
      ep0: { title: "认识 Specrails", summary: "一个缺陷，从一句话到经过审查的 Pull Request，哪怕引擎中途额度用尽。" },
      ep1: { title: "添加项目", summary: "两种开始方式：在任务中聊清楚，或从一个想法创建新项目。" },
      ep2: { title: "Intent：先达成一致，再动手", summary: "说出问题，商定含义，一起构建，再作为规格交付。" },
      ep3: { title: "会自我验证的循环", summary: "从模板创建自己的循环，设好上限，看它修复失败之处。" },
      ep4: { title: "通过 MCP 使用 Specrails", summary: "在你自己的助手里提出要求：Specrails 完成工作，并等你点头。" },
      ep5: { title: "插件", summary: "连接一次 Jira，团队的工单就成为你看板上的规格。" },
      ep6: { title: "Companion", summary: "在手机上查看运行、完成审查并打开 Pull Request。" },
      ep7: { title: "审查与合并", summary: "阅读改动、要求修正、决定如何合入，并让 Pull Request 保持绿色。" },
      ep8: { title: "出现问题时", summary: "运行停下了：为什么停、如何继续，以及什么永远不会丢。" },
      ep9: { title: "同时处理多个规格", summary: "排满轨道，一次全部启动，让收件箱告诉你哪里需要你。" },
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
      ep0: { title: "Specrails を知る", summary: "ひとことの不具合報告からレビュー済みのプルリクエストまで。途中でエンジンが上限に達しても。" },
      ep1: { title: "プロジェクトを追加", summary: "始め方は2つ：ミッションで相談するか、アイデアから新しく作るか。" },
      ep2: { title: "Intent：まず合意、それから構築", summary: "課題を伝え、意味をすり合わせ、一緒に作って、スペックとして引き渡す。" },
      ep3: { title: "検証するループ", summary: "テンプレートから自分のループを作り、上限を決めて、失敗を直す様子を見守る。" },
      ep4: { title: "MCP で使う Specrails", summary: "いつものアシスタントから頼むだけ。Specrails が作業し、あなたの承認を待ちます。" },
      ep5: { title: "プラグイン", summary: "Jira を一度つなげば、チームのチケットがボードのスペックに。" },
      ep6: { title: "Companion", summary: "スマホで実行を確認し、レビューして、プルリクエストを開く。" },
      ep7: { title: "レビューとマージ", summary: "変更を読み、修正を頼み、取り込み方を決めて、プルリクエストをグリーンに保つ。" },
      ep8: { title: "うまくいかないとき", summary: "実行が止まった理由、続け方、そして決して失われないもの。" },
      ep9: { title: "複数のスペックを同時に", summary: "レールを埋めて一斉に起動。あなたの番は受信トレイが知らせます。" },
    },
  },
};

/** "Episode 0" / "第 0 集" / "第0話" depending on the language. */
export function episodeLabel(languageId: LanguageId, copy: VideosCopy, n: number): string {
  if (languageId === "zh") return `第 ${n} 集`;
  if (languageId === "ja") return `第${n}話`;
  return `${copy.episode} ${n}`;
}
