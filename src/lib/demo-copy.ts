import { hasScene } from "@/lib/demo-scenes";
import type { LanguageId } from "@/lib/i18n";
import { VIDEOS } from "@/lib/videos-copy";

/** The scenes of the landing stage, in tab order: the path of a piece of work, then what surrounds it. */
const SCENES = ["intent", "rails", "projects", "analytics", "mcp", "companion", "cloud"] as const;
export type DemoId = (typeof SCENES)[number];
/** The ones the demo of this site has. */
export const DEMO_IDS: readonly DemoId[] = SCENES.filter(hasScene);

/** What a phone, where Desktop does not fit, shows of the stage: the films that stand for a scene. */
export const PHONE_FILMS = ([["intent", 2], ["rails", 3], ["chains", 5], ["cloud", 10]] as const).flatMap(([name, episode]) =>
  VIDEOS.filter((entry) => entry.episode === episode).map((entry) => ({ name, entry })),
);
/** The scenes there is something for on a phone: a film, or the app itself. */
export const PHONE_SCENES: readonly DemoId[] = DEMO_IDS.filter((id) => id === "companion" || PHONE_FILMS.some(({ name }) => name === id));

export interface DemoTabCopy {
  label: string;
  title: string;
  body: string;
  /** What to do in the scene. */
  hint: string;
}

export interface DemoCopy {
  /** Accessible name of the stage. */
  title: string;
  /** Under the stage: what it is. */
  note: string;
  tryIt: string;
  restart: string;
  loading: string;
  tabs: Record<DemoId, DemoTabCopy>;
}

export const DEMO_COPY: Record<LanguageId, DemoCopy> = {
  en: {
    title: "Don’t watch it. Use it.",
    note: "The app itself, with sample data. Nothing leaves this page.",
    tryIt: "Try it",
    restart: "Restart the demo",
    loading: "Loading the demo…",
    tabs: {
      intent: { label: "Intent", title: "Start with an intent", body: "Tell your agent what you want. You agree on what it is before anything gets built, then choose how to continue.", hint: "Answer its question, press “Build it now” and watch the agent work. This is the app itself." },
      rails: { label: "Rails & chains", title: "Specs that build themselves", body: "An agent builds each Spec alone on its own branch. Chained, they go one after another, into one pull request.", hint: "Launch the chain “Order notices”, open the Spec that stopped, or merge the one that is ready." },
      projects: { label: "Projects", title: "Add a project by talking", body: "Say what you work on. The agent finds the repositories, or creates them, and the project is ready with them inside.", hint: "Press “Add project” and answer the agent." },
      analytics: { label: "Analytics", title: "Know what it cost", body: "Spending by project, Spec and mission, for every agent you use, and the limits you put on it.", hint: "Change the period, or press one of the Specs further down to see only what it cost." },
      mcp: { label: "MCP", title: "Drive it from your agent", body: "Claude or Codex use Specrails over MCP: they write Specs, launch them and ask you before anything that needs your yes.", hint: "Pick a request in the terminal and watch it happen in the app." },
      companion: { label: "Companion", title: "The same work, from your phone", body: "Your phone, paired with your computer. Answer the agent, launch a Spec or merge from wherever you are.", hint: "Answer the mission on the phone and watch Desktop follow, or the other way round." },
      cloud: { label: "Cloud", title: "The same work, on every computer", body: "See what each of your computers is building, go on with a mission where you are, or ask another one to build.", hint: "Open a Spec that the other computer is building, then its conversation. Write to its agent, or press “Continue here”." },
    },
  },
  es: {
    title: "No lo mires. Úsalo.",
    note: "La propia aplicación, con datos de ejemplo. Nada sale de esta página.",
    tryIt: "Pruébalo",
    restart: "Reiniciar la demo",
    loading: "Cargando la demo…",
    tabs: {
      intent: { label: "Intent", title: "Empieza con una intención", body: "Cuéntale a tu agente qué quieres. Acordáis el qué antes de construir nada y luego eliges cómo seguir.", hint: "Contesta a su pregunta, pulsa «Construir ahora» y mira cómo trabaja el agente. Es la propia aplicación." },
      rails: { label: "Rails y cadenas", title: "Specs que se construyen solas", body: "Un agente construye cada Spec solo, en su propia rama. En cadena van una detrás de otra y acaban en una sola pull request.", hint: "Lanza la cadena «Avisos de pedidos», abre la Spec que se paró o fusiona la que está lista." },
      projects: { label: "Proyectos", title: "Añade un proyecto hablando", body: "Di en qué trabajas. El agente encuentra los repositorios, o los crea, y el proyecto queda listo con ellos dentro.", hint: "Pulsa «Añadir proyecto» y contesta al agente." },
      analytics: { label: "Analíticas", title: "Mira lo que ha costado", body: "El gasto por proyecto, Spec y misión, de cada agente que usas, y los límites que le pones.", hint: "Cambia el periodo o pulsa una de las Specs de más abajo para ver solo lo que ha costado." },
      mcp: { label: "MCP", title: "Contrólalo desde tu agente", body: "Claude o Codex usan Specrails por MCP: escriben Specs, las lanzan y te preguntan antes de lo que necesita tu sí.", hint: "Elige una petición en el terminal y mira cómo ocurre en la aplicación." },
      companion: { label: "Companion", title: "El mismo trabajo, desde el móvil", body: "Tu móvil, emparejado con tu ordenador. Contesta al agente, lanza una Spec o fusiona desde donde estés.", hint: "Contesta a la misión en el móvil y mira cómo Desktop lo sigue, o al revés." },
      cloud: { label: "Cloud", title: "El mismo trabajo, en todos tus ordenadores", body: "Mira qué construye cada uno de tus ordenadores, sigue con una misión donde estés o pídele a otro que construya.", hint: "Abre una Spec que esté construyendo el otro ordenador y luego su conversación. Escribe a su agente o pulsa «Seguir aquí»." },
    },
  },
  fr: {
    title: "Ne le regardez pas. Utilisez-le.",
    note: "L’application elle-même, avec des données d’exemple. Rien ne quitte cette page.",
    tryIt: "Essayez",
    restart: "Relancer la démo",
    loading: "Chargement de la démo…",
    tabs: {
      intent: { label: "Intent", title: "Commencez par une intention", body: "Dites à votre agent ce que vous voulez. Avant de construire, vous vous mettez d’accord sur ce qu’il faut faire, puis vous choisissez la suite.", hint: "Répondez à sa question, cliquez sur « Construire maintenant » et regardez l’agent travailler. C’est l’application elle-même." },
      rails: { label: "Rails et chaînes", title: "Des Specs qui se construisent seules", body: "Un agent construit chaque Spec seul, sur sa propre branche. En chaîne, elles se suivent et aboutissent à une seule pull request.", hint: "Lancez la chaîne « Notifications de commande », ouvrez la Spec qui s’est arrêtée ou fusionnez celle qui est prête." },
      projects: { label: "Projets", title: "Ajoutez un projet en parlant", body: "Dites sur quoi vous travaillez. L’agent trouve les dépôts, ou les crée, et le projet est prêt, dépôts compris.", hint: "Cliquez sur « Ajouter un projet » et répondez à l’agent." },
      analytics: { label: "Statistiques", title: "Sachez ce que cela a coûté", body: "Les dépenses par projet, Spec et mission, pour chaque agent utilisé, et les limites que vous leur fixez.", hint: "Changez la période, ou choisissez une des Specs plus bas pour ne voir que ce qu’elle a coûté." },
      mcp: { label: "MCP", title: "Pilotez-le depuis votre agent", body: "Claude ou Codex utilisent Specrails via MCP : ils écrivent des Specs, les lancent et demandent votre accord quand il le faut.", hint: "Choisissez une demande dans le terminal et regardez-la se faire dans l’application." },
      companion: { label: "Companion", title: "Le même travail, depuis le téléphone", body: "Votre téléphone, appairé avec votre ordinateur. Répondez à l’agent, lancez une Spec ou fusionnez où que vous soyez.", hint: "Répondez à la mission sur le téléphone et regardez Desktop suivre, ou l’inverse." },
      cloud: { label: "Cloud", title: "Le même travail, sur tous vos ordinateurs", body: "Voyez ce que construit chacun de vos ordinateurs, reprenez une mission là où vous êtes ou demandez à un autre de construire.", hint: "Ouvrez une Spec que l’autre ordinateur construit, puis sa conversation. Écrivez à son agent ou cliquez sur « Continuer ici »." },
    },
  },
  de: {
    title: "Nicht zuschauen. Benutzen.",
    note: "Die App selbst, mit Beispieldaten. Nichts verlässt diese Seite.",
    tryIt: "Probier’s aus",
    restart: "Demo neu starten",
    loading: "Demo wird geladen…",
    tabs: {
      intent: { label: "Intent", title: "Starte mit einer Absicht", body: "Sag deinem Agenten, was du willst. Ihr klärt das Was, bevor gebaut wird, und dann wählst du den Weg.", hint: "Beantworte seine Frage, klicke auf „Jetzt bauen“ und sieh dem Agenten bei der Arbeit zu. Das ist die App selbst." },
      rails: { label: "Rails und Ketten", title: "Specs, die sich selbst bauen", body: "Ein Agent baut jede Spec allein auf ihrem eigenen Branch. In einer Kette folgt eine auf die andere, und am Ende steht ein einziger Pull Request.", hint: "Starte die Kette „Bestellbenachrichtigungen“, öffne die Spec, die gestoppt hat, oder merge die, die bereit ist." },
      projects: { label: "Projekte", title: "Projekt im Gespräch hinzufügen", body: "Sag, woran du arbeitest. Der Agent findet die Repositorys oder legt sie an, und das Projekt steht mit ihnen bereit.", hint: "Klick auf „Projekt hinzufügen“ und antworte dem Agenten." },
      analytics: { label: "Analysen", title: "Wissen, was es gekostet hat", body: "Die Ausgaben nach Projekt, Spec und Mission, für jeden Agenten, und die Limits, die du setzt.", hint: "Ändere den Zeitraum oder wähle weiter unten eine Spec, um nur zu sehen, was sie gekostet hat." },
      mcp: { label: "MCP", title: "Steuere es über deinen Agenten", body: "Claude oder Codex nutzen Specrails über MCP: Sie schreiben Specs, starten sie und fragen dich, wenn etwas dein Ja braucht.", hint: "Wähle eine Anfrage im Terminal und sieh zu, wie die App sie ausführt." },
      companion: { label: "Companion", title: "Dieselbe Arbeit, vom Telefon aus", body: "Dein Telefon, gekoppelt mit deinem Computer. Antworte dem Agenten, starte eine Spec oder merge, wo immer du bist.", hint: "Antworte auf dem Telefon in der Mission und sieh zu, wie Desktop folgt, oder umgekehrt." },
      cloud: { label: "Cloud", title: "Dieselbe Arbeit, auf jedem deiner Computer", body: "Sieh, was jeder deiner Computer baut, mach mit einer Mission da weiter, wo du bist, oder lass einen anderen bauen.", hint: "Öffne eine Spec, die der andere Computer baut, und dann ihre Unterhaltung. Schreib dem Agenten oder drück auf „Hier weitermachen“." },
    },
  },
  pt: {
    title: "Não assista. Use.",
    note: "O próprio aplicativo, com dados de exemplo. Nada sai desta página.",
    tryIt: "Experimente",
    restart: "Reiniciar a demo",
    loading: "Carregando a demo…",
    tabs: {
      intent: { label: "Intent", title: "Comece com uma intenção", body: "Diga ao seu agente o que você quer. Vocês combinam o que é antes de construir, e você escolhe como seguir.", hint: "Responda à pergunta dele, clique em “Construir agora” e veja o agente trabalhar. É o próprio aplicativo." },
      rails: { label: "Rails e cadeias", title: "Specs que se constroem sozinhas", body: "Um agente constrói cada Spec sozinho, em sua própria branch. Em cadeia, vão uma após a outra e terminam em uma única pull request.", hint: "Lance a cadeia “Avisos de encomendas”, abra a Spec que parou ou integre a que está pronta." },
      projects: { label: "Projetos", title: "Adicione um projeto conversando", body: "Diga em que você trabalha. O agente encontra os repositórios, ou os cria, e o projeto fica pronto com eles.", hint: "Clique em “Adicionar projeto” e responda ao agente." },
      analytics: { label: "Estatísticas", title: "Saiba quanto custou", body: "O gasto por projeto, Spec e missão, de cada agente que você usa, e os limites que você define.", hint: "Mude o período ou clique em uma das Specs mais abaixo para ver só o que ela custou." },
      mcp: { label: "MCP", title: "Controle pelo seu agente", body: "Claude ou Codex usam o Specrails via MCP: escrevem Specs, iniciam a construção e perguntam quando algo precisa do seu sim.", hint: "Escolha um pedido no terminal e veja acontecer no aplicativo." },
      companion: { label: "Companion", title: "O mesmo trabalho, pelo celular", body: "Seu celular, emparelhado com o seu computador. Responda ao agente, lance uma Spec ou integre uma pull request de onde estiver.", hint: "Responda à missão no celular e veja o Desktop acompanhar, ou o contrário." },
      cloud: { label: "Cloud", title: "O mesmo trabalho, em todos os seus computadores", body: "Veja o que cada um dos seus computadores constrói, continue uma missão onde estiver ou peça a outro que construa.", hint: "Abra uma Spec em construção no outro computador e depois a conversa dela. Escreva ao agente ou clique em “Continuar aqui”." },
    },
  },
  it: {
    title: "Non guardarla. Usala.",
    note: "L’app stessa, con dati di esempio. Nulla esce da questa pagina.",
    tryIt: "Provala",
    restart: "Riavvia la demo",
    loading: "Caricamento della demo…",
    tabs: {
      intent: { label: "Intent", title: "Parti da un’intenzione", body: "Di’ al tuo agente cosa vuoi. Prima di costruire concordi con lui che cosa fare, poi scegli come proseguire.", hint: "Rispondi alla sua domanda, premi “Costruisci ora” e guarda l’agente al lavoro. È l’app stessa." },
      rails: { label: "Rail e catene", title: "Spec che si costruiscono da sole", body: "Un agente costruisce ogni Spec da solo, sul proprio branch. In catena vanno una dopo l’altra e finiscono in un’unica pull request.", hint: "Lancia la catena “Avvisi sugli ordini”, apri la Spec che si è fermata o unisci quella pronta." },
      projects: { label: "Progetti", title: "Aggiungi un progetto parlando", body: "Di’ su cosa lavori. L’agente trova i repository, o li crea, e il progetto è pronto con i repository già dentro.", hint: "Premi “Aggiungi progetto” e rispondi all’agente." },
      analytics: { label: "Statistiche", title: "Sapere quanto è costato", body: "La spesa per progetto, Spec e missione, per ogni agente che usi, e i limiti che imposti.", hint: "Cambia il periodo o premi una delle Spec più in basso per vedere solo quanto è costata." },
      mcp: { label: "MCP", title: "Guidalo dal tuo agente", body: "Claude o Codex usano Specrails via MCP: scrivono Spec, le lanciano e chiedono il tuo sì quando serve.", hint: "Scegli una richiesta nel terminale e guardala accadere nell’app." },
      companion: { label: "Companion", title: "Lo stesso lavoro, dal telefono", body: "Il tuo telefono, associato al tuo computer. Rispondi all’agente, lancia una Spec o unisci una pull request da dove sei.", hint: "Rispondi alla missione sul telefono e guarda Desktop seguirlo, o viceversa." },
      cloud: { label: "Cloud", title: "Lo stesso lavoro, su tutti i tuoi computer", body: "Guarda che cosa costruisce ognuno dei tuoi computer, riprendi una missione dove sei o chiedi a un altro di costruire.", hint: "Apri una Spec che l’altro computer sta costruendo, poi la sua conversazione. Scrivi al suo agente o premi “Continua qui”." },
    },
  },
  zh: {
    title: "别只看，用起来。",
    note: "这就是应用本身，使用示例数据。任何内容都不会离开此页面。",
    tryIt: "试一试",
    restart: "重新开始演示",
    loading: "正在加载演示…",
    tabs: {
      intent: { label: "Intent", title: "从意图开始", body: "告诉代理你想要什么。动手之前先对齐要做什么，再选择后续方式。", hint: "回答它的问题，点击“立即构建”，看代理开始工作。这就是应用本身。" },
      rails: { label: "Rail 与链", title: "自动构建的 Spec", body: "代理在独立分支上单独构建每个 Spec。连成链后逐个进行，最终汇成一个拉取请求。", hint: "启动“订单通知”链，打开停下来的 Spec，或合并已经就绪的那个。" },
      projects: { label: "项目", title: "聊一聊就能添加项目", body: "说说你在做什么。代理会找到或创建所需的仓库，项目随即就绪。", hint: "点击“添加项目”，然后回答代理。" },
      analytics: { label: "分析", title: "清楚花了多少", body: "按项目、Spec 和任务查看每个代理的花费，以及你设定的上限。", hint: "切换时间范围，或点击下方列表里的一个 Spec，只看它花了多少。" },
      mcp: { label: "MCP", title: "用你的代理来操作它", body: "Claude 或 Codex 通过 MCP 使用 Specrails：编写 Spec、启动构建，需要你同意的事会先问你。", hint: "在终端里选一个请求，看它在应用中发生。" },
      companion: { label: "Companion", title: "同一份工作，在手机上继续", body: "你的手机与电脑配对。无论身在何处，都能回复代理、启动 Spec 或合并。", hint: "在手机上回复任务，看 Desktop 同步变化，反过来也可以。" },
      cloud: { label: "Cloud", title: "同一份工作，在每台电脑上继续", body: "看看每台电脑正在构建什么，在你所在的地方接着做任务，或者让另一台电脑来构建。", hint: "打开另一台电脑正在构建的 Spec，再打开它的对话。写给它的代理，或点击“在这里继续”。" },
    },
  },
  ja: {
    title: "見るだけでなく、使ってみて。",
    note: "サンプルデータで動くアプリそのものです。このページの外には何も送られません。",
    tryIt: "試してみよう",
    restart: "デモをやり直す",
    loading: "デモを読み込み中…",
    tabs: {
      intent: { label: "Intent", title: "意図から始める", body: "やりたいことをエージェントに伝えます。作る前に「何を」をすり合わせ、進め方を選びます。", hint: "質問に答えて「今すぐ実装」を押し、エージェントが作業する様子をご覧ください。これはアプリそのものです。" },
      rails: { label: "レールとチェーン", title: "自動で実装される Spec", body: "エージェントが Spec を専用のブランチで、単独で実装します。チェーンにすれば順番に進み、1つのプルリクエストにまとまります。", hint: "「注文通知」チェーンを開始する、止まった Spec を開く、準備のできた Spec をマージする。" },
      projects: { label: "プロジェクト", title: "話すだけでプロジェクトを追加", body: "何に取り組んでいるかを伝えます。エージェントがリポジトリを見つけるか作成し、プロジェクトが整います。", hint: "「プロジェクトを追加」を押して、エージェントに答える。" },
      analytics: { label: "分析", title: "いくらかかったかが分かる", body: "使っているエージェントごとに、プロジェクト、Spec、ミッション別の支出と、設定した上限を確認できます。", hint: "期間を変える、または下の一覧から Spec を選び、それだけの費用を見る。" },
      mcp: { label: "MCP", title: "あなたのエージェントから操作", body: "Claude や Codex が MCP で Specrails を使います。Spec を書いて開始し、承認が必要なことは先に尋ねます。", hint: "ターミナルで依頼を選び、アプリで起きることを見る。" },
      companion: { label: "Companion", title: "同じ仕事を、スマートフォンから", body: "コンピューターとペアリングしたスマートフォン。どこからでもエージェントに答え、Spec を開始し、マージできます。", hint: "スマートフォンでミッションに答え、Desktop が追従する様子を見る。その逆も。" },
      cloud: { label: "Cloud", title: "同じ仕事を、どのコンピューターでも", body: "それぞれのコンピューターが何を実装しているかを確かめ、今いる場所でミッションを続け、別の1台に実装を頼めます。", hint: "別のコンピューターで実装中の Spec を開き、次にその会話を開く。エージェントに書くか、「ここで続ける」を押す。" },
    },
  },
};
