import type { LanguageId } from "@/lib/i18n";

/** The interactive demos on the landing, in tab order. */
export const DEMO_IDS = ["projects", "intent", "rails", "loops", "providers", "observability", "mcp"] as const;
export type DemoId = (typeof DEMO_IDS)[number];

/** The order of the scenes on the landing stage: the path of a piece of work, ending on your own project. */
export const STAGE_ORDER = ["intent", "rails", "loops", "providers", "observability", "mcp", "projects"] as const satisfies readonly DemoId[];

export interface DemoTabCopy {
  /** Short tab label. */
  label: string;
  title: string;
  body: string;
  /** "Try it" instruction shown next to the demo. */
  hint: string;
}

export interface DemoCopy {
  eyebrow: string;
  title: string;
  intro: string;
  /** Disclosure under the demos. */
  note: string;
  tryIt: string;
  restart: string;
  loading: string;
  tabs: Record<DemoId, DemoTabCopy>;
}

export const DEMO_COPY: Record<LanguageId, DemoCopy> = {
  en: {
    eyebrow: "Inside the app",
    title: "Don't watch it. Play with it.",
    intro: "Guided demos with sample data in English.",
    note: "Guided demos with sample data in English.",
    tryIt: "Try it",
    restart: "Restart demo",
    loading: "Loading demo…",
    tabs: {
      projects: { label: "Projects", title: "Add a project", body: "Start with a mission, a repository you already have or an empty project.", hint: "Choose Existing project or New project." },
      intent: { label: "Intent", title: "Start with an intent", body: "Tell your agent what you want. You agree on the what before anything is built, then choose how to continue.", hint: "Start from a problem or add context with @." },
      rails: { label: "Board & Rails", title: "Filter the board", body: "The board groups active and closed Specs. Labels narrow the list.", hint: "Open Filters and choose backend." },
      loops: { label: "Chains", title: "Link Specs in order", body: "A chain runs its Specs in sequence. Hold it before dissolving it.", hint: "Open the chain menu and choose Rename." },
      providers: { label: "Multi-provider", title: "AI connections", body: "Desktop lists CLI providers and local engines separately.", hint: "Expand the local engine with Show settings." },
      observability: { label: "Observability", title: "Project analytics", body: "The overview combines activity and spend across projects.", hint: "Compare 7, 30 and 90 days." },
      mcp: { label: "MCP", title: "MCP settings", body: "Desktop keeps the MCP server and mobile connection in separate panels.", hint: "Select MCP in Settings, then compare Mobile." },
    },
  },
  es: {
    eyebrow: "Dentro de la app",
    title: "No lo mires. Juega con él.",
    intro: "Demos guiadas con datos de ejemplo en inglés.",
    note: "Demos guiadas con datos de ejemplo en inglés.",
    tryIt: "Pruébalo",
    restart: "Reiniciar demo",
    loading: "Cargando demo…",
    tabs: {
      projects: { label: "Proyectos", title: "Añade un proyecto", body: "Empieza con una misión, un repositorio existente o un proyecto vacío.", hint: "Elige Existing project o New project." },
      intent: { label: "Intent", title: "Empieza con una intención", body: "Cuéntale a tu agente qué quieres. Acordáis el qué antes de construir nada y luego eliges cómo seguir.", hint: "Empieza con Start from a problem o añade contexto con @." },
      rails: { label: "Board y Rails", title: "Filtra el tablero", body: "El tablero distingue Specs activas y cerradas. Las etiquetas acotan la lista.", hint: "Abre Filters y elige backend." },
      loops: { label: "Cadenas", title: "Ordena las Specs", body: "Una cadena ejecuta las Specs en orden. Ponla en pausa antes de disolverla.", hint: "Abre el menú de la cadena y elige Rename." },
      providers: { label: "Multi-proveedor", title: "Conexiones de IA", body: "Desktop separa los proveedores de CLI de los motores locales.", hint: "Despliega el motor local con Show settings." },
      observability: { label: "Observabilidad", title: "Analítica de proyectos", body: "La vista general reúne la actividad y el gasto de los proyectos.", hint: "Compara 7, 30 y 90 días." },
      mcp: { label: "MCP", title: "Ajustes de MCP", body: "Desktop separa el servidor MCP de la conexión móvil.", hint: "Selecciona MCP en Settings y luego consulta Mobile." },
    },
  },
  fr: {
    eyebrow: "Dans l’app",
    title: "Ne le regardez pas. Jouez avec.",
    intro: "Démos guidées avec des données en anglais.",
    note: "Démos guidées avec des données en anglais.",
    tryIt: "Essayez",
    restart: "Relancer la démo",
    loading: "Chargement de la démo…",
    tabs: {
      projects: { label: "Projets", title: "Ajouter un projet", body: "Partez d’une mission, d’un dépôt existant ou d’un projet vide.", hint: "Choisissez Existing project ou New project." },
      intent: { label: "Intent", title: "Commencez par une intention", body: "Dites à votre agent ce que vous voulez. Vous vous accordez sur le quoi avant de construire, puis choisissez la suite.", hint: "Choisissez Start from a problem ou ajoutez du contexte avec @." },
      rails: { label: "Board et Rails", title: "Filtrez le tableau", body: "Le tableau distingue les Specs actives et fermées. Les étiquettes filtrent la liste.", hint: "Ouvrez Filters et choisissez backend." },
      loops: { label: "Chaînes", title: "Ordonnez les Specs", body: "Une chaîne exécute ses Specs dans l’ordre. Suspendez-la avant de la dissoudre.", hint: "Ouvrez le menu de la chaîne et choisissez Rename." },
      providers: { label: "Multi-fournisseur", title: "Connexions IA", body: "Desktop sépare les fournisseurs CLI des moteurs locaux.", hint: "Dépliez le moteur local avec Show settings." },
      observability: { label: "Observabilité", title: "Analyse des projets", body: "La synthèse regroupe activité et dépenses des projets.", hint: "Comparez 7, 30 et 90 jours." },
      mcp: { label: "MCP", title: "Paramètres MCP", body: "Le serveur MCP et la connexion mobile ont des panneaux distincts.", hint: "Dans Settings, choisissez MCP puis Mobile." },
    },
  },
  de: {
    eyebrow: "In der App",
    title: "Nicht zuschauen. Ausprobieren.",
    intro: "Geführte Demos mit englischen Beispieldaten.",
    note: "Geführte Demos mit englischen Beispieldaten.",
    tryIt: "Probier’s aus",
    restart: "Demo neu starten",
    loading: "Demo wird geladen…",
    tabs: {
      projects: { label: "Projekte", title: "Projekt hinzufügen", body: "Beginne mit einer Mission, einem vorhandenen Repository oder einem leeren Projekt.", hint: "Wähle Existing project oder New project." },
      intent: { label: "Intent", title: "Starte mit einer Absicht", body: "Sag deinem Agenten, was du willst. Ihr klärt das Was, bevor gebaut wird, und dann wählst du den Weg.", hint: "Wähle Start from a problem oder füge mit @ Kontext hinzu." },
      rails: { label: "Board & Rails", title: "Board filtern", body: "Das Board trennt aktive und geschlossene Specs. Labels grenzen die Liste ein.", hint: "Öffne Filters und wähle backend." },
      loops: { label: "Ketten", title: "Specs anordnen", body: "Eine Kette führt Specs nacheinander aus. Halte sie vor dem Auflösen an.", hint: "Öffne das Kettenmenü und wähle Rename." },
      providers: { label: "Multi-Anbieter", title: "KI-Verbindungen", body: "Desktop trennt CLI-Anbieter von lokalen Engines.", hint: "Öffne die lokale Engine mit Show settings." },
      observability: { label: "Observability", title: "Projektanalyse", body: "Die Übersicht zeigt Aktivität und Kosten aller Projekte.", hint: "Vergleiche 7, 30 und 90 Tage." },
      mcp: { label: "MCP", title: "MCP-Einstellungen", body: "MCP-Server und mobile Verbindung haben eigene Einstellungen.", hint: "Wähle in Settings zuerst MCP und dann Mobile." },
    },
  },
  pt: {
    eyebrow: "Dentro do app",
    title: "Não assista. Brinque com ele.",
    intro: "Demos guiadas com dados de exemplo em inglês.",
    note: "Demos guiadas com dados de exemplo em inglês.",
    tryIt: "Experimente",
    restart: "Reiniciar demo",
    loading: "Carregando demo…",
    tabs: {
      projects: { label: "Projetos", title: "Adicionar um projeto", body: "Comece com uma missão, um repositório existente ou um projeto vazio.", hint: "Escolha Existing project ou New project." },
      intent: { label: "Intent", title: "Comece com uma intenção", body: "Diga ao seu agente o que você quer. Vocês combinam o quê antes de construir e você escolhe como seguir.", hint: "Escolha Start from a problem ou adicione contexto com @." },
      rails: { label: "Board e Rails", title: "Filtre o quadro", body: "O quadro distingue Specs ativas e fechadas. As etiquetas filtram a lista.", hint: "Abra Filters e escolha backend." },
      loops: { label: "Cadeias", title: "Ordene as Specs", body: "Uma cadeia executa as Specs por ordem. Suspenda-a antes de a dissolver.", hint: "Abra o menu da cadeia e escolha Rename." },
      providers: { label: "Multiprovedor", title: "Ligações de IA", body: "O Desktop separa os fornecedores CLI dos motores locais.", hint: "Expanda o motor local com Show settings." },
      observability: { label: "Observabilidade", title: "Análise de projetos", body: "O resumo reúne a atividade e os gastos dos projetos.", hint: "Compare 7, 30 e 90 dias." },
      mcp: { label: "MCP", title: "Definições de MCP", body: "O servidor MCP e a ligação móvel têm painéis separados.", hint: "Em Settings, selecione MCP e depois Mobile." },
    },
  },
  it: {
    eyebrow: "Dentro l’app",
    title: "Non guardarlo. Giocaci.",
    intro: "Demo guidate con dati di esempio in inglese.",
    note: "Demo guidate con dati di esempio in inglese.",
    tryIt: "Provalo",
    restart: "Riavvia demo",
    loading: "Caricamento demo…",
    tabs: {
      projects: { label: "Progetti", title: "Aggiungi un progetto", body: "Inizia con una missione, un repository esistente o un progetto vuoto.", hint: "Scegli Existing project o New project." },
      intent: { label: "Intent", title: "Parti da un’intenzione", body: "Di’ al tuo agente cosa vuoi. Concordate il cosa prima di costruire, poi scegli come proseguire.", hint: "Scegli Start from a problem o aggiungi contesto con @." },
      rails: { label: "Board e Rails", title: "Filtra la bacheca", body: "La bacheca distingue le Spec attive e chiuse. Le etichette filtrano la lista.", hint: "Apri Filters e scegli backend." },
      loops: { label: "Catene", title: "Ordina le Spec", body: "Una catena esegue le Spec in ordine. Sospendila prima di scioglierla.", hint: "Apri il menu della catena e scegli Rename." },
      providers: { label: "Multi-provider", title: "Connessioni IA", body: "Desktop separa i provider CLI dai motori locali.", hint: "Espandi il motore locale con Show settings." },
      observability: { label: "Osservabilità", title: "Analisi dei progetti", body: "La panoramica riunisce attività e spese dei progetti.", hint: "Confronta 7, 30 e 90 giorni." },
      mcp: { label: "MCP", title: "Impostazioni MCP", body: "Il server MCP e la connessione mobile hanno pannelli separati.", hint: "In Settings scegli MCP e poi Mobile." },
    },
  },
  zh: {
    eyebrow: "应用内部",
    title: "别只看，动手玩。",
    intro: "使用英文示例数据的引导演示。",
    note: "使用英文示例数据的引导演示。",
    tryIt: "试一试",
    restart: "重新开始演示",
    loading: "正在加载演示…",
    tabs: {
      projects: { label: "项目", title: "添加项目", body: "从任务、已有仓库或空项目开始。", hint: "选择 Existing project 或 New project。" },
      intent: { label: "Intent", title: "从意图开始", body: "告诉智能体你想要什么。动手之前先对齐要做什么，再选择后续方式。", hint: "选择 Start from a problem 或用 @ 添加上下文。" },
      rails: { label: "看板与轨道", title: "筛选看板", body: "看板区分活跃和已关闭的 Spec，可按标签筛选。", hint: "打开 Filters，选择 backend。" },
      loops: { label: "任务链", title: "排列 Spec", body: "任务链按顺序执行 Spec。解散前需先暂停。", hint: "打开任务链菜单，选择 Rename。" },
      providers: { label: "多提供商", title: "AI 连接", body: "Desktop 分开列出 CLI 提供商和本地引擎。", hint: "用 Show settings 展开本地引擎。" },
      observability: { label: "可观测性", title: "项目分析", body: "概览汇总所有项目的活动和费用。", hint: "比较 7、30 和 90 天的数据。" },
      mcp: { label: "MCP", title: "MCP 设置", body: "MCP 服务器与移动连接分别设置。", hint: "在 Settings 中选择 MCP，再查看 Mobile。" },
    },
  },
  ja: {
    eyebrow: "アプリの中身",
    title: "見るだけじゃなく、触ってみて。",
    intro: "英語のサンプルデータを使ったガイド付きデモです。",
    note: "英語のサンプルデータを使ったガイド付きデモです。",
    tryIt: "試してみよう",
    restart: "デモをやり直す",
    loading: "デモを読み込み中…",
    tabs: {
      projects: { label: "プロジェクト", title: "プロジェクトの追加", body: "ミッション、既存リポジトリ、空のプロジェクトから始めます。", hint: "Existing project または New project を選びます。" },
      intent: { label: "Intent", title: "意図から始める", body: "やりたいことをエージェントに伝えます。作る前に「何を」をすり合わせ、進め方を選びます。", hint: "Start from a problem を選ぶか、@ で情報を追加します。" },
      rails: { label: "ボードとレール", title: "ボードを絞り込む", body: "ボードでは進行中と終了した Spec をラベルで絞り込めます。", hint: "Filters で backend を選びます。" },
      loops: { label: "チェーン", title: "Spec の順序を決める", body: "チェーンは順番に Spec を実行します。解除する前に一時停止します。", hint: "チェーンのメニューで Rename を選びます。" },
      providers: { label: "マルチプロバイダー", title: "AI 接続", body: "Desktop は CLI とローカルエンジンを分けて表示します。", hint: "Show settings でローカルエンジンを展開します。" },
      observability: { label: "オブザーバビリティ", title: "プロジェクト分析", body: "すべてのプロジェクトの活動と費用をまとめて確認できます。", hint: "7 日、30 日、90 日の期間を比較します。" },
      mcp: { label: "MCP", title: "MCP 設定", body: "MCP サーバーとモバイル接続は別々に設定します。", hint: "Settings で MCP、次に Mobile を選びます。" },
    },
  },
};
