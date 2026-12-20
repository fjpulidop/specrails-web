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
  /** Link to the current guide for this earlier simulation. */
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
    tryIt: "Earlier version · sample data",
    restart: "Restart demo",
    loading: "Loading demo…",
    tabs: {
      projects: { label: "Projects", title: "Add a project and its repositories", body: "Desktop 4 · A project is a product with one shared set of Specs. It can hold one repository, several repositories, or extra folders used only as context.", hint: "Desktop 4 guide" },
      intent: { label: "Intent", title: "From Intent to Spec", body: "Desktop 4 · Accept the criteria, settle open questions and choose Save as Spec.", hint: "Desktop 4 guide" },
      rails: { label: "Board & Rails", title: "Build a Spec live or alone", body: "Desktop 4 · Build live or launch on a rail with time and spending limits.", hint: "Desktop 4 guide" },
      loops: { label: "Review", title: "Verification, review and delivery", body: "Desktop 4 · Check the evidence and independent review. Approve live delivery. On a rail the agent opens the draft PR automatically. You decide when to merge.", hint: "Desktop 4 guide" },
      providers: { label: "Multi-provider", title: "Connect an AI provider", body: "Desktop 4 · Specrails works with the AI you already have: a coding CLI signed in on your computer (Claude Code, Codex, Gemini or Kimi), or a model you run yourself. Your provider account and its billing stay yours.", hint: "Desktop 4 guide" },
      observability: { label: "Observability", title: "See what you spend", body: "Desktop 4 · Analytics shows where your AI spend goes and lets you set limits on it.", hint: "Desktop 4 guide" },
      mcp: { label: "MCP", title: "Control Specrails from another AI", body: "Desktop 4 · The Specrails MCP server lets an AI assistant such as Claude Code or Codex work with Specrails: read your projects, define and build Specs, and follow the work. The agent in your missions uses the same tools.", hint: "Desktop 4 guide" },
    },
  },
  es: {
    eyebrow: "Dentro de la app",
    title: "No lo mires. Juega con él.",
    intro: "Réplicas vivas de Specrails Desktop. Cada una se reproduce sola; pulsa lo que quieras para tomar el control.",
    note: "Réplicas interactivas con datos de ejemplo",
    tryIt: "Versión anterior · datos de ejemplo",
    restart: "Reiniciar demo",
    loading: "Cargando demo…",
    tabs: {
      projects: { label: "Proyectos", title: "Añade un proyecto y sus repositorios", body: "Desktop 4 · Un proyecto es un producto con un único conjunto compartido de Specs. Puede tener un repositorio, varios, o carpetas extra que sirven solo de contexto.", hint: "Guía de Desktop 4" },
      intent: { label: "Intent", title: "Del Intent a la Spec", body: "Desktop 4 · Acepta los criterios, resuelve las preguntas y elige Guardar como Spec.", hint: "Guía de Desktop 4" },
      rails: { label: "Board y Rails", title: "Construye una Spec en vivo o sola", body: "Desktop 4 · Construye en vivo o lanza en un rail con límites de tiempo y gasto.", hint: "Guía de Desktop 4" },
      loops: { label: "Revisión", title: "Verificación, revisión y entrega", body: "Desktop 4 · Comprueba las pruebas y la revisión independiente. En vivo apruebas la entrega. En un rail el agente abre la PR en borrador automáticamente. Tú decides cuándo fusionar.", hint: "Guía de Desktop 4" },
      providers: { label: "Multi-proveedor", title: "Conecta un proveedor de IA", body: "Desktop 4 · Specrails funciona con la IA que ya tienes: un CLI de programación con la sesión iniciada en tu ordenador (Claude Code, Codex, Gemini o Kimi), o un modelo que ejecutas tú mismo. Tu cuenta del proveedor y su facturación siguen siendo tuyas.", hint: "Guía de Desktop 4" },
      observability: { label: "Observabilidad", title: "Mira en qué gastas", body: "Desktop 4 · Analíticas te muestra a dónde va tu gasto en IA y te deja ponerle límites.", hint: "Guía de Desktop 4" },
      mcp: { label: "MCP", title: "Controla Specrails desde otra IA", body: "Desktop 4 · El servidor MCP de Specrails permite que un asistente de IA como Claude Code o Codex trabaje con Specrails: leer tus proyectos, definir y construir Specs y seguir el trabajo. El agente de tus misiones usa las mismas herramientas.", hint: "Guía de Desktop 4" },
    },
  },
  fr: {
    eyebrow: "Dans l’app",
    title: "Ne le regardez pas. Jouez avec.",
    intro: "Des répliques vivantes de Specrails Desktop. Chacune se joue seule ; cliquez n’importe où pour prendre la main.",
    note: "Répliques interactives avec données d’exemple",
    tryIt: "Version précédente · données fictives",
    restart: "Relancer la démo",
    loading: "Chargement de la démo…",
    tabs: {
      projects: { label: "Projets", title: "Ajouter un projet et ses dépôts", body: "Desktop 4 · Un projet est un produit avec un seul ensemble partagé de Specs. Il peut contenir un dépôt, plusieurs dépôts, ou des dossiers supplémentaires utilisés uniquement comme contexte.", hint: "Guide de Desktop 4" },
      intent: { label: "Intent", title: "De l'Intent à la Spec", body: "Desktop 4 · Acceptez les critères, réglez les questions et choisissez Enregistrer comme Spec.", hint: "Guide de Desktop 4" },
      rails: { label: "Board et Rails", title: "Construire une Spec en direct ou seul", body: "Desktop 4 · Construisez en direct ou lancez sur un rail avec des limites de durée et de dépenses.", hint: "Guide de Desktop 4" },
      loops: { label: "Revue", title: "Vérification, revue et livraison", body: "Desktop 4 · Consultez les preuves et la revue indépendante. En direct, approuvez la livraison. Sur un rail, l’agent ouvre automatiquement la PR en brouillon. Vous décidez de la fusion.", hint: "Guide de Desktop 4" },
      providers: { label: "Multi-fournisseur", title: "Connecter un fournisseur d'IA", body: "Desktop 4 · Specrails fonctionne avec l'IA que vous avez déjà : une CLI de code connectée sur votre ordinateur (Claude Code, Codex, Gemini ou Kimi), ou un modèle que vous faites tourner vous-même. Votre compte chez le fournisseur et sa facturation restent les vôtres.", hint: "Guide de Desktop 4" },
      observability: { label: "Observabilité", title: "Voir ce que vous dépensez", body: "Desktop 4 · Analytics montre où va votre dépense d'IA et vous permet de la limiter.", hint: "Guide de Desktop 4" },
      mcp: { label: "MCP", title: "Piloter Specrails depuis une autre IA", body: "Desktop 4 · Le serveur MCP de Specrails permet à un assistant d'IA comme Claude Code ou Codex de travailler avec Specrails : lire vos projets, définir et construire des Specs, et suivre le travail. L'agent de vos missions utilise les mêmes outils.", hint: "Guide de Desktop 4" },
    },
  },
  de: {
    eyebrow: "In der App",
    title: "Nicht zuschauen. Ausprobieren.",
    intro: "Live-Nachbauten von Specrails Desktop. Jede spielt sich selbst ab; klick irgendwo, um zu übernehmen.",
    note: "Interaktive Nachbauten mit Beispieldaten",
    tryIt: "Ältere Version · Beispieldaten",
    restart: "Demo neu starten",
    loading: "Demo wird geladen…",
    tabs: {
      projects: { label: "Projekte", title: "Ein Projekt und seine Repositorys hinzufügen", body: "Desktop 4 · Ein Projekt ist ein Produkt mit einer gemeinsamen Menge von Specs. Es kann ein Repository enthalten, mehrere Repositorys oder zusätzliche Ordner, die nur als Kontext dienen.", hint: "Anleitung für Desktop 4" },
      intent: { label: "Intent", title: "Vom Intent zur Spec", body: "Desktop 4 · Akzeptiere die Kriterien, kläre offene Fragen und wähle Als Spec speichern.", hint: "Anleitung für Desktop 4" },
      rails: { label: "Board & Rails", title: "Eine Spec live oder allein bauen", body: "Desktop 4 · Baue live oder starte auf einem Rail mit Zeit- und Ausgabenlimit.", hint: "Anleitung für Desktop 4" },
      loops: { label: "Prüfung", title: "Verifizierung, Review und Lieferung", body: "Desktop 4 · Prüfe Nachweise und unabhängiges Review. Live bestätigst du die Lieferung. Auf einem Rail öffnet der Agent automatisch einen PR-Entwurf. Du entscheidest über den Merge.", hint: "Anleitung für Desktop 4" },
      providers: { label: "Multi-Anbieter", title: "Einen KI-Anbieter verbinden", body: "Desktop 4 · Specrails arbeitet mit der KI, die du schon hast: einer Coding-CLI, die auf deinem Computer angemeldet ist (Claude Code, Codex, Gemini oder Kimi), oder einem Modell, das du selbst betreibst. Dein Konto beim Anbieter und seine Abrechnung bleiben deine.", hint: "Anleitung für Desktop 4" },
      observability: { label: "Observability", title: "Sehen, was du ausgibst", body: "Desktop 4 · Analytics zeigt, wohin deine KI-Ausgaben gehen, und lässt dich Limits dafür setzen.", hint: "Anleitung für Desktop 4" },
      mcp: { label: "MCP", title: "Specrails von einer anderen KI aus steuern", body: "Desktop 4 · Mit dem MCP-Server von Specrails kann ein KI-Assistent wie Claude Code oder Codex mit Specrails arbeiten: deine Projekte lesen, Specs festlegen und bauen und der Arbeit folgen. Der Agent in deinen Missionen nutzt dieselben Tools.", hint: "Anleitung für Desktop 4" },
    },
  },
  pt: {
    eyebrow: "Dentro do app",
    title: "Não assista. Brinque com ele.",
    intro: "Réplicas vivas do Specrails Desktop. Cada uma se reproduz sozinha; clique em qualquer coisa para assumir.",
    note: "Réplicas interativas com dados de exemplo",
    tryIt: "Versão anterior · dados de exemplo",
    restart: "Reiniciar demo",
    loading: "Carregando demo…",
    tabs: {
      projects: { label: "Projetos", title: "Adicionar um projeto e os seus repositórios", body: "Desktop 4 · Um projeto é um produto com um só conjunto partilhado de Specs. Pode ter um repositório, vários repositórios ou pastas extra usadas só como contexto.", hint: "Guia do Desktop 4" },
      intent: { label: "Intent", title: "Do Intent à Spec", body: "Desktop 4 · Aceite os critérios, resolva as questões e escolha Guardar como Spec.", hint: "Guia do Desktop 4" },
      rails: { label: "Board e Rails", title: "Construir uma Spec em direto ou sozinha", body: "Desktop 4 · Construa em direto ou lance num rail com limites de tempo e gastos.", hint: "Guia do Desktop 4" },
      loops: { label: "Revisão", title: "Verificação, revisão e entrega", body: "Desktop 4 · Verifique as provas e a revisão independente. Em direto aprova a entrega. Num rail o agente abre automaticamente a PR em rascunho. Decide quando integrar.", hint: "Guia do Desktop 4" },
      providers: { label: "Multiprovedor", title: "Ligar um fornecedor de IA", body: "Desktop 4 · O Specrails funciona com a IA que já tem: uma CLI de programação com sessão iniciada no seu computador (Claude Code, Codex, Gemini ou Kimi), ou um modelo que você mesmo execute. A sua conta no fornecedor e a respetiva faturação continuam a ser suas.", hint: "Guia do Desktop 4" },
      observability: { label: "Observabilidade", title: "Ver o que gasta", body: "Desktop 4 · As Análises mostram para onde vai o seu gasto em IA e permitem definir-lhe limites.", hint: "Guia do Desktop 4" },
      mcp: { label: "MCP", title: "Controlar o Specrails a partir de outra IA", body: "Desktop 4 · O servidor MCP do Specrails permite que um assistente de IA como o Claude Code ou o Codex trabalhe com o Specrails: ler os seus projetos, definir e construir Specs e acompanhar o trabalho. O agente das suas missões usa as mesmas ferramentas.", hint: "Guia do Desktop 4" },
    },
  },
  it: {
    eyebrow: "Dentro l’app",
    title: "Non guardarlo. Giocaci.",
    intro: "Repliche vive di Specrails Desktop. Ognuna si avvia da sola; clicca qualsiasi cosa per prendere il controllo.",
    note: "Repliche interattive con dati di esempio",
    tryIt: "Versione precedente · dati di esempio",
    restart: "Riavvia demo",
    loading: "Caricamento demo…",
    tabs: {
      projects: { label: "Progetti", title: "Aggiungere un progetto e i suoi repository", body: "Desktop 4 · Un progetto è un prodotto con un unico insieme condiviso di Spec. Può contenere un repository, più repository, oppure cartelle aggiuntive usate solo come contesto.", hint: "Guida a Desktop 4" },
      intent: { label: "Intent", title: "Dall’Intent alla Spec", body: "Desktop 4 · Accetta i criteri, risolvi le domande e scegli Salva come Spec.", hint: "Guida a Desktop 4" },
      rails: { label: "Board e Rails", title: "Costruire una Spec dal vivo o da sola", body: "Desktop 4 · Costruisci dal vivo o avvia su un rail con limiti di tempo e spesa.", hint: "Guida a Desktop 4" },
      loops: { label: "Revisione", title: "Verifica, revisione e consegna", body: "Desktop 4 · Controlla le prove e la revisione indipendente. Dal vivo approvi la consegna. Su un rail l’agente apre automaticamente la PR in bozza. Decidi tu quando fare il merge.", hint: "Guida a Desktop 4" },
      providers: { label: "Multi-provider", title: "Collegare un provider di IA", body: "Desktop 4 · Specrails funziona con l’IA che hai già: una CLI di programmazione con accesso effettuato sul tuo computer (Claude Code, Codex, Gemini o Kimi), oppure un modello che esegui tu. L’account del provider e la sua fatturazione restano tuoi.", hint: "Guida a Desktop 4" },
      observability: { label: "Osservabilità", title: "Vedere quanto spendi", body: "Desktop 4 · Analytics mostra dove va la tua spesa in IA e ti permette di fissarle dei limiti.", hint: "Guida a Desktop 4" },
      mcp: { label: "MCP", title: "Controllare Specrails da un’altra IA", body: "Desktop 4 · Il server MCP di Specrails permette a un assistente di IA come Claude Code o Codex di lavorare con Specrails: leggere i tuoi progetti, definire e costruire Spec, e seguire il lavoro. L’agente nelle tue missioni usa gli stessi strumenti.", hint: "Guida a Desktop 4" },
    },
  },
  zh: {
    eyebrow: "应用内部",
    title: "别只看，动手玩。",
    intro: "Specrails Desktop 的实时复刻。每个演示会自动播放；点击任意位置即可接管。",
    note: "使用示例数据的交互式复刻",
    tryIt: "旧版演示 · 示例数据",
    restart: "重新开始演示",
    loading: "正在加载演示…",
    tabs: {
      projects: { label: "项目", title: "添加项目及其仓库", body: "Desktop 4 · 一个项目就是一个产品，拥有一组共享的 Spec。它可以包含一个仓库、多个仓库，或者只用作上下文的额外文件夹。", hint: "Desktop 4 指南" },
      intent: { label: "Intent", title: "从 Intent 到 Spec", body: "Desktop 4 · 接受标准，处理问题，然后选择“保存为 Spec”。", hint: "Desktop 4 指南" },
      rails: { label: "看板与轨道", title: "实时或独自构建 Spec", body: "Desktop 4 · 实时构建，或在 Rail 上启动并限制时间和费用。", hint: "Desktop 4 指南" },
      loops: { label: "评审", title: "验证、评审和交付", body: "Desktop 4 · 查看证据和独立审查结果。实时模式需要你批准交付。在 Rail 上，代理会自动创建草稿 PR。由你决定何时合并。", hint: "Desktop 4 指南" },
      providers: { label: "多提供商", title: "连接 AI 提供商", body: "Desktop 4 · Specrails 使用你已经拥有的 AI：在你电脑上登录的编码 CLI（Claude Code、Codex、Gemini 或 Kimi），或者你自己运行的模型。你的提供商账户及其账单仍然归你所有。", hint: "Desktop 4 指南" },
      observability: { label: "可观测性", title: "查看你的花费", body: "Desktop 4 · 分析页面显示你的 AI 花费去了哪里，并让你为它设置上限。", hint: "Desktop 4 指南" },
      mcp: { label: "MCP", title: "从另一个 AI 控制 Specrails", body: "Desktop 4 · Specrails MCP 服务器让 Claude Code 或 Codex 这样的 AI 助手与 Specrails 协作：读取你的项目、定义和构建 Spec，以及跟进工作。你任务中的代理也使用同样的工具。", hint: "Desktop 4 指南" },
    },
  },
  ja: {
    eyebrow: "アプリの中身",
    title: "見るだけじゃなく、触ってみて。",
    intro: "Specrails Desktop のライブレプリカ。自動で再生され、どこかをクリックすると操作を引き継げます。",
    note: "サンプルデータを使ったインタラクティブなレプリカ",
    tryIt: "旧バージョン・サンプルデータ",
    restart: "デモをやり直す",
    loading: "デモを読み込み中…",
    tabs: {
      projects: { label: "プロジェクト", title: "プロジェクトとリポジトリを追加する", body: "Desktop 4 · プロジェクトは、Specの一覧を 1 つ共有するプロダクトです。リポジトリを 1 つ、または複数持てます。コンテキストとしてだけ使う追加のフォルダーも持てます。", hint: "Desktop 4 ガイド" },
      intent: { label: "Intent", title: "Intent からSpecへ", body: "Desktop 4 · 基準を承認し、質問を解決して「Specとして保存」を選びます。", hint: "Desktop 4 ガイド" },
      rails: { label: "ボードとレール", title: "Specをライブで、または単独で実装する", body: "Desktop 4 · ライブで実装するか、時間と費用に上限を設けてレールで起動します。", hint: "Desktop 4 ガイド" },
      loops: { label: "レビュー", title: "検証、レビュー、納品", body: "Desktop 4 · 証拠と独立したレビューを確認します。ライブでは納品を承認します。レールではエージェントが自動でドラフト PR を作成します。マージはあなたが決めます。", hint: "Desktop 4 ガイド" },
      providers: { label: "マルチプロバイダー", title: "AI プロバイダーを接続する", body: "Desktop 4 · Specrails は、すでにお使いの AI で動きます。コンピューターでサインイン済みのコーディング CLI（Claude Code、Codex、Gemini、Kimi）、または自分で動かすモデルです。プロバイダーのアカウントと請求は、あなたのものです。", hint: "Desktop 4 ガイド" },
      observability: { label: "オブザーバビリティ", title: "支出を確認する", body: "Desktop 4 · 分析では、AI の支出がどこに使われたかを確認し、上限を設定できます。", hint: "Desktop 4 ガイド" },
      mcp: { label: "MCP", title: "別の AI から Specrails を操作する", body: "Desktop 4 · Specrails MCP サーバーを使うと、Claude Code や Codex のような AI アシスタントが Specrails で作業できます。プロジェクトを読み、Specを定義して実装し、作業を追います。ミッションのエージェントも同じツールを使います。", hint: "Desktop 4 ガイド" },
    },
  },
};
