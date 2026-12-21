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
    intro: "Live replicas of Specrails Desktop. Each one plays itself; click anything to take over.",
    note: "Interactive replicas with sample data",
    tryIt: "Try it",
    restart: "Restart demo",
    loading: "Loading demo…",
    tabs: {
      projects: { label: "Projects", title: "Add a project, three ways", body: "Talk it through in a mission and the agent finds or creates the repositories, add a repository you already have, or turn an idea into a new project with a Milestone-1 backlog.", hint: "Click “Add project” and pick a mode." },
      intent: { label: "Intent", title: "Start with an intent", body: "Tell your agent what you want. You agree on the what before anything is built, then choose how to continue.", hint: "Accept the criteria, save the Spec and watch the agent build it. This is the app itself." },
      rails: { label: "Board & Rails", title: "Specs onto rails", body: "Your backlog lives on the board. Drop specs onto rails and launch them in parallel, each in its own worktree.", hint: "Drag a spec onto a rail (or use “Move to rail”), then hit the rocket and confirm." },
      loops: { label: "Loops", title: "Loops that verify", body: "Implement plans, builds, verifies and reviews each spec. Failed checks and rejected reviews go back to a Fixer. Every step is visible and editable.", hint: "Open Implement with “Edit”, pick a scenario, run the loop and click any node." },
      providers: { label: "Multi-provider", title: "Claude, Codex or local AI", body: "Pick the engine per rail, mission or spec. When one provider hits its usage limit, carry on with another.", hint: "Change a rail’s engine, or push Claude to its limit." },
      observability: { label: "Observability", title: "See everything your AI does", body: "Cost, jobs and success rate across projects and categories, plus a diagnosis of every failed run.", hint: "Switch the period, hover the chart, open the failed job and pick how to go on." },
      mcp: { label: "MCP", title: "Drive it from your agent", body: "Claude or Codex control Specrails over MCP: launch runs, wait for them and open PRs without opening the app.", hint: "Pick a prompt and watch the agent drive the rails." },
    },
  },
  es: {
    eyebrow: "Dentro de la app",
    title: "No lo mires. Juega con él.",
    intro: "Réplicas vivas de Specrails Desktop. Cada una se reproduce sola; pulsa lo que quieras para tomar el control.",
    note: "Réplicas interactivas con datos de ejemplo",
    tryIt: "Pruébalo",
    restart: "Reiniciar demo",
    loading: "Cargando demo…",
    tabs: {
      projects: { label: "Proyectos", title: "Añade un proyecto, de tres formas", body: "Cuéntaselo a una misión y el agente encuentra o crea los repositorios, añade un repositorio que ya tienes o convierte una idea en un proyecto nuevo con su backlog del Milestone 1.", hint: "Pulsa “Añadir proyecto” y elige un modo." },
      intent: { label: "Intent", title: "Empieza con una intención", body: "Cuéntale a tu agente qué quieres. Acordáis el qué antes de construir nada y luego eliges cómo seguir.", hint: "Acepta los criterios, guarda la Spec y mira cómo el agente la construye. Es la propia aplicación." },
      rails: { label: "Board y Rails", title: "Specs a los raíles", body: "Tu backlog vive en el tablero. Suelta specs en raíles y lánzalos en paralelo, cada uno en su worktree.", hint: "Arrastra una spec a un raíl (o usa “Mover a un rail”), pulsa el cohete y confirma." },
      loops: { label: "Loops", title: "Loops que verifican", body: "Implement planifica, construye, verifica y revisa cada spec. Los checks que fallan y las revisiones rechazadas vuelven a un Fixer. Cada paso se ve y se puede editar.", hint: "Abre Implement con “Editar”, elige un escenario, ejecuta el loop y pulsa cualquier nodo." },
      providers: { label: "Multi-proveedor", title: "Claude, Codex o IA local", body: "Elige motor por raíl, misión o spec. Si un proveedor llega a su límite de uso, sigue con otro.", hint: "Cambia el motor de un raíl o lleva Claude al límite." },
      observability: { label: "Observabilidad", title: "Ve todo lo que hace tu IA", body: "Coste, jobs y tasa de éxito por proyecto y categoría, y el diagnóstico de cada run que falla.", hint: "Cambia el periodo, pasa por la gráfica, abre el job fallido y elige cómo seguir." },
      mcp: { label: "MCP", title: "Contrólalo desde tu agente", body: "Claude o Codex controlan Specrails por MCP: lanzan runs, esperan y abren PRs sin abrir la app.", hint: "Elige una petición y mira cómo el agente mueve los raíles." },
    },
  },
  fr: {
    eyebrow: "Dans l’app",
    title: "Ne le regardez pas. Jouez avec.",
    intro: "Des répliques vivantes de Specrails Desktop. Chacune se joue seule ; cliquez n’importe où pour prendre la main.",
    note: "Répliques interactives avec données d’exemple",
    tryIt: "Essayez",
    restart: "Relancer la démo",
    loading: "Chargement de la démo…",
    tabs: {
      projects: { label: "Projets", title: "Ajoutez un projet, de trois façons", body: "Parlez-en dans une mission et l’agent trouve ou crée les dépôts, ajoutez un dépôt existant, ou transformez une idée en nouveau projet avec son backlog Milestone 1.", hint: "Cliquez sur « Ajouter un projet » et choisissez un mode." },
      intent: { label: "Intent", title: "Commencez par une intention", body: "Dites à votre agent ce que vous voulez. Vous vous accordez sur le quoi avant de construire, puis choisissez la suite.", hint: "Acceptez les critères, enregistrez la Spec et regardez l’agent la construire. C’est l’application elle-même." },
      rails: { label: "Board et Rails", title: "Des specs sur les rails", body: "Votre backlog vit sur le tableau. Déposez des specs sur des rails et lancez-les en parallèle, chacune dans son worktree.", hint: "Glissez une spec sur un rail (ou « Déplacer vers un rail »), puis la fusée et confirmez." },
      loops: { label: "Loops", title: "Des loops qui vérifient", body: "Implement planifie, construit, vérifie et relit chaque spec. Les checks en échec et les revues refusées repartent vers un Fixer. Chaque étape est visible et modifiable.", hint: "Ouvrez Implement avec « Modifier », choisissez un scénario, lancez la loop et cliquez sur un nœud." },
      providers: { label: "Multi-fournisseur", title: "Claude, Codex ou IA locale", body: "Choisissez le moteur par rail, mission ou spec. Quand un fournisseur atteint sa limite, continuez avec un autre.", hint: "Changez le moteur d’un rail ou poussez Claude à sa limite." },
      observability: { label: "Observabilité", title: "Voyez tout ce que fait votre IA", body: "Coûts, jobs et taux de réussite par projet et catégorie, plus le diagnostic de chaque run échoué.", hint: "Changez la période, survolez le graphique, ouvrez le job échoué et choisissez la suite." },
      mcp: { label: "MCP", title: "Pilotez-le depuis votre agent", body: "Claude ou Codex pilotent Specrails via MCP : ils lancent, attendent et ouvrent des PR sans ouvrir l’app.", hint: "Choisissez une demande et regardez l’agent piloter les rails." },
    },
  },
  de: {
    eyebrow: "In der App",
    title: "Nicht zuschauen. Ausprobieren.",
    intro: "Live-Nachbauten von Specrails Desktop. Jede spielt sich selbst ab; klick irgendwo, um zu übernehmen.",
    note: "Interaktive Nachbauten mit Beispieldaten",
    tryIt: "Probier’s aus",
    restart: "Demo neu starten",
    loading: "Demo wird geladen…",
    tabs: {
      projects: { label: "Projekte", title: "Projekt hinzufügen, auf drei Wegen", body: "Besprich es in einer Mission und der Agent findet oder erstellt die Repositories, füge ein vorhandenes Repository hinzu oder mach aus einer Idee ein neues Projekt mit Milestone-1-Backlog.", hint: "Klick auf „Projekt hinzufügen“ und wähle einen Modus." },
      intent: { label: "Intent", title: "Starte mit einer Absicht", body: "Sag deinem Agenten, was du willst. Ihr klärt das Was, bevor gebaut wird, und dann wählst du den Weg.", hint: "Akzeptiere die Kriterien, speichere die Spec und sieh zu, wie der Agent sie baut. Das ist die App selbst." },
      rails: { label: "Board & Rails", title: "Specs auf die Rails", body: "Dein Backlog lebt auf dem Board. Zieh Specs auf Rails und starte sie parallel, jede in ihrem Worktree.", hint: "Zieh eine Spec auf eine Rail (oder „Auf Rail verschieben“), drück die Rakete und bestätige." },
      loops: { label: "Loops", title: "Loops, die prüfen", body: "Implement plant, baut, prüft und reviewt jede Spec. Fehlgeschlagene Checks und abgelehnte Reviews gehen zurück an einen Fixer. Jeder Schritt ist sichtbar und editierbar.", hint: "Öffne Implement mit „Bearbeiten“, wähle ein Szenario, starte den Loop und klick einen Knoten an." },
      providers: { label: "Multi-Anbieter", title: "Claude, Codex oder lokale KI", body: "Wähle die Engine pro Rail, Mission oder Spec. Erreicht ein Anbieter sein Limit, geht es mit einem anderen weiter.", hint: "Ändere die Engine einer Rail oder bring Claude ans Limit." },
      observability: { label: "Observability", title: "Sieh alles, was deine KI tut", body: "Kosten, Jobs und Erfolgsquote pro Projekt und Kategorie, dazu eine Diagnose jedes fehlgeschlagenen Runs.", hint: "Wechsle den Zeitraum, fahr über das Diagramm, öffne den fehlgeschlagenen Job und wähle, wie es weitergeht." },
      mcp: { label: "MCP", title: "Steuere es aus deinem Agenten", body: "Claude oder Codex steuern Specrails über MCP: Runs starten, abwarten und PRs öffnen, ohne die App zu öffnen.", hint: "Wähle einen Prompt und sieh zu, wie der Agent die Rails steuert." },
    },
  },
  pt: {
    eyebrow: "Dentro do app",
    title: "Não assista. Brinque com ele.",
    intro: "Réplicas vivas do Specrails Desktop. Cada uma se reproduz sozinha; clique em qualquer coisa para assumir.",
    note: "Réplicas interativas com dados de exemplo",
    tryIt: "Experimente",
    restart: "Reiniciar demo",
    loading: "Carregando demo…",
    tabs: {
      projects: { label: "Projetos", title: "Adicione um projeto, de três formas", body: "Converse numa missão e o agente encontra ou cria os repositórios, adicione um repositório que você já tem ou transforme uma ideia num projeto novo com backlog do Milestone 1.", hint: "Clique em “Adicionar projeto” e escolha um modo." },
      intent: { label: "Intent", title: "Comece com uma intenção", body: "Diga ao seu agente o que você quer. Vocês combinam o quê antes de construir e você escolhe como seguir.", hint: "Aceite os critérios, salve a Spec e veja o agente construí-la. É o próprio aplicativo." },
      rails: { label: "Board e Rails", title: "Specs nos trilhos", body: "Seu backlog vive no quadro. Solte specs nos trilhos e lance-as em paralelo, cada uma no seu worktree.", hint: "Arraste uma spec para um trilho (ou “Mover para um rail”), aperte o foguete e confirme." },
      loops: { label: "Loops", title: "Loops que verificam", body: "Implement planeja, constrói, verifica e revisa cada spec. Checks que falham e revisões rejeitadas voltam para um Fixer. Cada passo é visível e editável.", hint: "Abra o Implement com “Editar”, escolha um cenário, rode o loop e clique em qualquer nó." },
      providers: { label: "Multiprovedor", title: "Claude, Codex ou IA local", body: "Escolha o motor por trilho, missão ou spec. Quando um provedor bate o limite, siga com outro.", hint: "Troque o motor de um trilho ou leve o Claude ao limite." },
      observability: { label: "Observabilidade", title: "Veja tudo o que sua IA faz", body: "Custo, jobs e taxa de sucesso por projeto e categoria, além do diagnóstico de cada run que falha.", hint: "Mude o período, passe pelo gráfico, abra o job que falhou e escolha como seguir." },
      mcp: { label: "MCP", title: "Controle pelo seu agente", body: "Claude ou Codex controlam o Specrails via MCP: lançam runs, aguardam e abrem PRs sem abrir o app.", hint: "Escolha um pedido e veja o agente mover os trilhos." },
    },
  },
  it: {
    eyebrow: "Dentro l’app",
    title: "Non guardarlo. Giocaci.",
    intro: "Repliche vive di Specrails Desktop. Ognuna si avvia da sola; clicca qualsiasi cosa per prendere il controllo.",
    note: "Repliche interattive con dati di esempio",
    tryIt: "Provalo",
    restart: "Riavvia demo",
    loading: "Caricamento demo…",
    tabs: {
      projects: { label: "Progetti", title: "Aggiungi un progetto, in tre modi", body: "Parlane in una missione e l’agente trova o crea i repository, aggiungi un repository che hai già o trasforma un’idea in un nuovo progetto con il backlog del Milestone 1.", hint: "Clicca “Aggiungi progetto” e scegli una modalità." },
      intent: { label: "Intent", title: "Parti da un’intenzione", body: "Di’ al tuo agente cosa vuoi. Concordate il cosa prima di costruire, poi scegli come proseguire.", hint: "Accetta i criteri, salva la Spec e guarda l’agente mentre la costruisce. È l’app stessa." },
      rails: { label: "Board e Rails", title: "Spec sui binari", body: "Il tuo backlog vive sulla board. Trascina le spec sui binari e lanciale in parallelo, ognuna nel suo worktree.", hint: "Trascina una spec su un binario (o “Sposta su un rail”), premi il razzo e conferma." },
      loops: { label: "Loop", title: "Loop che verificano", body: "Implement pianifica, costruisce, verifica e revisiona ogni spec. I check falliti e le review respinte tornano a un Fixer. Ogni passo è visibile e modificabile.", hint: "Apri Implement con “Modifica”, scegli uno scenario, avvia il loop e clicca un nodo." },
      providers: { label: "Multi-provider", title: "Claude, Codex o IA locale", body: "Scegli il motore per binario, missione o spec. Quando un provider raggiunge il limite, continua con un altro.", hint: "Cambia il motore di un binario o porta Claude al limite." },
      observability: { label: "Osservabilità", title: "Vedi tutto ciò che fa la tua IA", body: "Costi, job e tasso di successo per progetto e categoria, più la diagnosi di ogni run fallito.", hint: "Cambia periodo, passa sul grafico, apri il job fallito e scegli come proseguire." },
      mcp: { label: "MCP", title: "Guidalo dal tuo agente", body: "Claude o Codex controllano Specrails via MCP: lanciano run, attendono e aprono PR senza aprire l’app.", hint: "Scegli una richiesta e guarda l’agente muovere i binari." },
    },
  },
  zh: {
    eyebrow: "应用内部",
    title: "别只看，动手玩。",
    intro: "Specrails Desktop 的实时复刻。每个演示会自动播放；点击任意位置即可接管。",
    note: "使用示例数据的交互式复刻",
    tryIt: "试一试",
    restart: "重新开始演示",
    loading: "正在加载演示…",
    tabs: {
      projects: { label: "项目", title: "三种方式添加项目", body: "在任务中聊一聊，智能体会找到或创建所需的仓库；也可以添加已有仓库，或把一个想法变成带 Milestone 1 待办的新项目。", hint: "点击 “添加项目”，选择一种方式。" },
      intent: { label: "Intent", title: "从意图开始", body: "告诉智能体你想要什么。动手之前先对齐要做什么，再选择后续方式。", hint: "接受标准，保存 Spec，看代理把它构建出来。这就是应用本身。" },
      rails: { label: "看板与轨道", title: "把规格送上轨道", body: "待办都在看板上。把规格拖到轨道上并行启动，每个都在独立的 worktree 中运行。", hint: "把规格拖到轨道上（或用 “放入 rail”），点火箭并确认。" },
      loops: { label: "循环", title: "会自我验证的循环", body: "Implement 负责规划、构建、验证并评审每个规格。检查失败或评审被拒都会交给 Fixer 修复。每一步都可见、可编辑。", hint: "用 “编辑” 打开 Implement，选择一个场景，运行循环，点击任意节点。" },
      providers: { label: "多提供商", title: "Claude、Codex 或本地 AI", body: "按轨道、任务或规格选择引擎。某个提供商达到额度上限时，换一个继续。", hint: "更换轨道的引擎，或把 Claude 推到上限。" },
      observability: { label: "可观测性", title: "看清 AI 做的每件事", body: "按项目和类别查看成本、任务数和成功率，以及每次失败运行的诊断。", hint: "切换时间范围、悬停图表，打开失败的任务，选择如何继续。" },
      mcp: { label: "MCP", title: "在智能体中驾驭它", body: "Claude 或 Codex 通过 MCP 控制 Specrails：启动运行、等待结果并创建 PR，无需打开应用。", hint: "选择一个指令，看智能体如何驱动轨道。" },
    },
  },
  ja: {
    eyebrow: "アプリの中身",
    title: "見るだけじゃなく、触ってみて。",
    intro: "Specrails Desktop のライブレプリカ。自動で再生され、どこかをクリックすると操作を引き継げます。",
    note: "サンプルデータを使ったインタラクティブなレプリカ",
    tryIt: "試してみよう",
    restart: "デモをやり直す",
    loading: "デモを読み込み中…",
    tabs: {
      projects: { label: "プロジェクト", title: "プロジェクトを3つの方法で追加", body: "ミッションで相談すれば、エージェントがリポジトリを見つけるか作成します。既存のリポジトリを追加することも、アイデアから Milestone 1 のバックログ付き新規プロジェクトを作ることもできます。", hint: "“プロジェクトを追加” をクリックしてモードを選ぶ。" },
      intent: { label: "Intent", title: "意図から始める", body: "やりたいことをエージェントに伝えます。作る前に「何を」をすり合わせ、進め方を選びます。", hint: "基準を承認して Spec を保存し、エージェントが構築する様子をご覧ください。これはアプリそのものです。" },
      rails: { label: "ボードとレール", title: "スペックをレールへ", body: "バックログはボードに。スペックをレールに置き、それぞれ専用の worktree で並列に実行します。", hint: "スペックをレールにドラッグ（または “レールに移動”）して、ロケットを押して確認。" },
      loops: { label: "ループ", title: "検証するループ", body: "Implement は各スペックを計画・構築・検証・レビュー。失敗したチェックや却下されたレビューは Fixer に戻ります。各ステップは見えて編集できます。", hint: "“編集” で Implement を開き、シナリオを選んでループを実行し、ノードをクリック。" },
      providers: { label: "マルチプロバイダー", title: "Claude、Codex、ローカル AI", body: "レール・ミッション・スペックごとにエンジンを選択。上限に達したら別のプロバイダーで続行します。", hint: "レールのエンジンを変えるか、Claude を上限まで使ってみる。" },
      observability: { label: "オブザーバビリティ", title: "AI の動きをすべて可視化", body: "プロジェクトやカテゴリごとのコスト・ジョブ数・成功率、そして失敗した各実行の診断。", hint: "期間を切り替え、グラフにカーソルを合わせ、失敗したジョブを開いて続け方を選ぶ。" },
      mcp: { label: "MCP", title: "エージェントから操作", body: "Claude や Codex が MCP で Specrails を操作。アプリを開かずに実行・待機・PR 作成まで。", hint: "プロンプトを選び、エージェントがレールを動かす様子を見る。" },
    },
  },
};
