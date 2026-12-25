import type { LanguageId } from "@/lib/i18n";
type Feature = {
  title: string;
  body: string;
};
export interface ProductCopy {
  eyebrow: string;
  title: string;
  accent: string;
  intro: string;
  workflow: string;
  skip: string;
  theme: string;
  menu: string;
  navigation: string;
  learn: string;
  workflowTitle: string;
  workflowBody: string;
  steps: [Feature, Feature, Feature, Feature];
  featureIntro: string;
  features: Feature[];
  companionTitle: string;
  companionBody: string;
  companionCta: string;
  docsTitle: string;
  docsBody: string;
  closing: string;
  local: string;
}
export const PRODUCT_COPY: Record<LanguageId, ProductCopy> = {
  en: {
    eyebrow: "YOUR WORKSPACE FOR AGENTIC SOFTWARE",
    title: "Start with a mission.",
    accent: "Ship with a plan.",
    intro: "Bring your idea, your repositories and your favorite agent. Specrails takes the idea from a conversation to a Spec you agree on, and from there to a verified pull request.",
    workflow: "Workflow",
    skip: "Skip to content",
    theme: "Change color theme",
    menu: "Open menu",
    navigation: "Main navigation",
    learn: "Explore the guide",
    workflowTitle: "A clear path from idea to pull request.",
    workflowBody: "A conversation gives direction. A Spec says what has to be true at the end. One agent builds it and proves it, with you there or on its own.",
    steps: [
      {
        title: "Start a mission",
        body: "Say what you want, with files, images or a capture of your app. The agent looks at your project first, then asks what only you can decide.",
      },
      {
        title: "Say yes once",
        body: "The agent writes an Intent on one card: what will be true when it is done, and what it decided for you. Change what you like; one yes makes it a Spec.",
      },
      {
        title: "Build it live, or on a rail",
        body: "Watch the agent and steer it, or let it work alone. Chain Specs and they go one after another on one branch.",
      },
      {
        title: "Review and merge",
        body: "Every criterion has its proof, the checks pass and another agent has reviewed the work. The pull request is waiting for you.",
      },
    ],
    featureIntro: "Everything around the agent matters, too. Specrails keeps the tools for understanding and directing the work close at hand.",
    features: [
      {
        title: "One project, many repositories",
        body: "Frontend, backend and more in one project. The agent finds which repositories a Spec touches and delivers a pull request in each.",
      },
      {
        title: "A conversation that keeps moving",
        body: "See what the agent says and does, in order, while it works. Add context at any time, edit or remove pending messages, or steer it when supported.",
      },
      {
        title: "Nothing leaves without proof",
        body: "Each Spec is built on a branch of its own. Specrails runs your checks and a review before it delivers, and sends back what fails.",
      },
      {
        title: "Know what it cost",
        body: "Spending by project, Spec and mission. Set a limit for the day, the week or the month, and nothing new starts once it is reached.",
      },
      {
        title: "Show the agent what you mean",
        body: "Browse your app, select a region and annotate the capture. Attach visual context directly to the mission.",
      },
      {
        title: "Make room for focused work",
        body: "Compare missions side by side in split view, or detach one into its own Desktop window. Keep both conversations within reach.",
      },
      {
        title: "Explore the code behind the work",
        body: "Browse files across repositories, search code, inspect history and diffs, and generate a file summary to understand its role.",
      },
      {
        title: "Connect your existing workflow",
        body: "Bring in issues from GitHub or Jira as Specs. And any agent of yours can drive Specrails over MCP, with your yes for what needs it.",
      },
      {
        title: "Your agents, your subscriptions",
        body: "Use Claude, Codex or a local model, and pick one per mission or per Spec. Every mission shows how much of your plan you have used.",
      },
      {
        title: "Have another computer build it",
        body: "With Specrails Cloud, launch a Spec from your laptop and let the office computer build it, with its own agents. Each computer does only what you allow it to.",
      },
    ],
    companionTitle: "Keep the work moving from your phone.",
    companionBody: "Specrails Companion is the phone and tablet app for your own Specrails Desktop. Answer the agent, say yes to an Intent, launch a Spec or a chain, merge what is ready and pick up what stopped, under the same rules and confirmations as Desktop.",
    companionCta: "Open Companion",
    docsTitle: "Understand the workflow. Make it your own.",
    docsBody: "Practical guides for your first mission, live and unattended builds, chains, delivery and working from your phone.",
    closing: "What will your next mission be?",
    local: "Open source. Local workspace. Your agent subscriptions.",
  },
  es: {
    eyebrow: "TU ESPACIO PARA CREAR SOFTWARE CON AGENTES",
    title: "Empieza con una misión.",
    accent: "Entrega con un plan.",
    intro: "Trae tu idea, tus repositorios y tu agente favorito. Specrails la lleva de una conversación a una Spec que acordáis, y de ahí a una pull request verificada.",
    workflow: "Flujo de trabajo",
    skip: "Saltar al contenido",
    theme: "Cambiar tema de color",
    menu: "Abrir menú",
    navigation: "Navegación principal",
    learn: "Explorar la guía",
    workflowTitle: "Un camino claro de la idea a la pull request.",
    workflowBody: "La conversación marca el rumbo. La Spec dice qué tiene que ser verdad al final. Un agente la construye y lo demuestra, contigo delante o solo.",
    steps: [
      {
        title: "Inicia una misión",
        body: "Di lo que quieres, con archivos, imágenes o una captura de tu aplicación. El agente mira primero tu proyecto y después pregunta lo que solo tú puedes decidir.",
      },
      {
        title: "Di que sí una vez",
        body: "El agente escribe un Intent en una sola tarjeta: qué será verdad cuando esté hecho y qué ha decidido por ti. Cambia lo que quieras; con un sí se convierte en una Spec.",
      },
      {
        title: "Constrúyela en vivo o en un rail",
        body: "Mira al agente y guíalo, o déjalo trabajar solo. Encadena Specs y van una detrás de otra en una misma rama.",
      },
      {
        title: "Revisa y fusiona",
        body: "Cada criterio tiene su prueba, las comprobaciones pasan y otro agente ha revisado el trabajo. La pull request te espera.",
      },
    ],
    featureIntro: "Todo lo que rodea al agente también importa. Specrails reúne las herramientas para entender y dirigir el trabajo.",
    features: [
      {
        title: "Un proyecto, muchos repositorios",
        body: "Frontend, backend y más en un solo proyecto. El agente encuentra qué repositorios toca cada Spec y entrega una pull request en cada uno.",
      },
      {
        title: "Una conversación que sigue contigo",
        body: "Mira en orden lo que el agente dice y hace mientras trabaja. Añade contexto cuando quieras, edita o borra mensajes pendientes, o guíalo cuando el proveedor lo permita.",
      },
      {
        title: "Nada sale sin demostrarse",
        body: "Cada Spec se construye en su propia rama. Specrails pasa tus comprobaciones y una revisión antes de entregar, y devuelve lo que falla.",
      },
      {
        title: "Mira lo que ha costado",
        body: "El gasto por proyecto, Spec y misión. Pon un límite al día, a la semana o al mes, y nada nuevo empieza cuando se alcanza.",
      },
      {
        title: "Enséñale al agente lo que quieres",
        body: "Navega por tu aplicación, selecciona una región y anota la captura. Adjunta contexto visual directamente a la misión.",
      },
      {
        title: "Espacio para concentrarte",
        body: "Compara misiones en vista dividida o abre una en su propia ventana de Desktop. Ten ambas conversaciones a mano.",
      },
      {
        title: "Explora el código detrás del trabajo",
        body: "Navega por los archivos de tus repositorios, busca código, inspecciona el historial y los diffs, y genera un resumen para entender cada archivo.",
      },
      {
        title: "Conecta tu forma de trabajar",
        body: "Trae incidencias de GitHub o Jira como Specs. Y cualquier agente tuyo puede manejar Specrails por MCP, con tu sí para lo que lo necesita.",
      },
      {
        title: "Tus agentes, tus suscripciones",
        body: "Usa Claude, Codex o un modelo local, y elige uno por misión o por Spec. Cada misión muestra cuánto has gastado de tu plan.",
      },
      {
        title: "Que lo construya otro ordenador",
        body: "Con Specrails Cloud, lanza una Spec desde el portátil y que la construya el ordenador de la oficina, con sus propios agentes. Cada ordenador hace solo lo que tú le permites.",
      },
    ],
    companionTitle: "Que el trabajo siga avanzando desde tu móvil.",
    companionBody: "Specrails Companion es la app de móvil y tablet para tu propio Specrails Desktop. Contesta al agente, di que sí a un Intent, lanza una Spec o una cadena, fusiona lo que está listo y retoma lo que se paró, con las mismas reglas y confirmaciones que en Desktop.",
    companionCta: "Abrir Companion",
    docsTitle: "Conoce el flujo. Adáptalo a ti.",
    docsBody: "Guías prácticas para tu primera misión, la construcción en vivo o en un rail, las cadenas, la entrega y el trabajo desde el móvil.",
    closing: "¿Cuál será tu próxima misión?",
    local: "Código abierto. Espacio de trabajo local. Tus suscripciones de agentes.",
  },
  fr: {
    eyebrow: "VOTRE ESPACE DE DÉVELOPPEMENT AVEC DES AGENTS",
    title: "Commencez par une mission.",
    accent: "Livrez avec un plan.",
    intro: "Votre idée, vos dépôts et votre agent préféré. Specrails mène cette idée d’une conversation à une Spec que vous approuvez, puis à une pull request vérifiée.",
    workflow: "Méthode",
    skip: "Aller au contenu",
    theme: "Changer de thème",
    menu: "Ouvrir le menu",
    navigation: "Navigation principale",
    learn: "Explorer le guide",
    workflowTitle: "Un chemin clair de l’idée à la pull request.",
    workflowBody: "La conversation donne la direction. La Spec dit ce qui doit être vrai à la fin. Un agent la construit et le prouve, avec vous ou seul.",
    steps: [
      {
        title: "Lancez une mission",
        body: "Dites ce que vous voulez, avec des fichiers, des images ou une capture de votre application. L’agent regarde d’abord votre projet, puis demande ce que vous seul pouvez décider.",
      },
      {
        title: "Dites oui une fois",
        body: "L’agent écrit un Intent sur une seule carte : ce qui sera vrai quand ce sera fait, et ce qu’il a décidé pour vous. Changez ce que vous voulez ; un oui en fait une Spec.",
      },
      {
        title: "Construisez-la en direct ou sur un rail",
        body: "Suivez l’agent et guidez-le, ou laissez-le travailler seul. Enchaînez des Specs : elles se suivent sur une même branche.",
      },
      {
        title: "Relisez et fusionnez",
        body: "Chaque critère a sa preuve, les vérifications passent et un autre agent a relu le travail. La pull request vous attend.",
      },
    ],
    featureIntro: "Les outils autour de l’agent comptent aussi. Gardez sous la main de quoi comprendre et orienter son travail.",
    features: [
      {
        title: "Un projet, plusieurs dépôts",
        body: "Frontend, backend et plus dans un seul projet. L’agent trouve les dépôts que touche une Spec et livre une pull request dans chacun.",
      },
      {
        title: "Une conversation continue",
        body: "Voyez dans l’ordre ce que l’agent dit et fait pendant qu’il travaille. Ajoutez du contexte à tout moment, modifiez ou supprimez les messages en attente et guidez-le lorsque le fournisseur le permet.",
      },
      {
        title: "Rien ne sort sans preuve",
        body: "Chaque Spec est construite sur sa propre branche. Avant de livrer, Specrails lance vos vérifications et une revue, et renvoie ce qui échoue.",
      },
      {
        title: "Sachez ce que cela a coûté",
        body: "Les dépenses par projet, Spec et mission. Fixez une limite par jour, semaine ou mois : une fois atteinte, rien de nouveau ne démarre.",
      },
      {
        title: "Montrez votre intention",
        body: "Naviguez dans l’application, sélectionnez une zone et annotez la capture pour la mission.",
      },
      {
        title: "De l’espace pour se concentrer",
        body: "Comparez les missions en vue partagée ou détachez-en une dans sa propre fenêtre Desktop. Gardez les deux conversations à portée de main.",
      },
      {
        title: "Explorez le code derrière le travail",
        body: "Parcourez les fichiers des dépôts, recherchez du code, examinez l’historique et les diffs, et générez un résumé du rôle d’un fichier.",
      },
      {
        title: "Connectez votre méthode",
        body: "Importez des tickets GitHub ou Jira comme Specs. Et n’importe lequel de vos agents peut piloter Specrails via MCP, avec votre accord quand il le faut.",
      },
      {
        title: "Vos agents, vos abonnements",
        body: "Utilisez Claude, Codex ou un modèle local, et choisissez-en un par mission ou par Spec. Chaque mission montre ce que vous avez consommé de votre forfait.",
      },
      {
        title: "Confiez la construction à un autre ordinateur",
        body: "Avec Specrails Cloud, lancez une Spec depuis votre ordinateur portable et laissez celui du bureau la construire, avec ses propres agents. Chaque ordinateur ne fait que ce que vous lui permettez.",
      },
    ],
    companionTitle: "Faites avancer le travail depuis votre téléphone.",
    companionBody: "Specrails Companion est l’app mobile et tablette de votre propre Specrails Desktop. Répondez à l’agent, dites oui à un Intent, lancez une Spec ou une chaîne, fusionnez ce qui est prêt et relancez ce qui s’est arrêté, avec les mêmes règles et confirmations que sur Desktop.",
    companionCta: "Ouvrir Companion",
    docsTitle: "Comprenez la méthode. Adaptez-la.",
    docsBody: "Des guides pour votre première mission, la construction en direct ou sur un rail, les chaînes, la livraison et le mobile.",
    closing: "Quelle sera votre prochaine mission ?",
    local: "Open source. Espace local. Vos abonnements aux agents.",
  },
  de: {
    eyebrow: "DEIN ARBEITSPLATZ FÜR SOFTWARE MIT AGENTEN",
    title: "Starte mit einer Mission.",
    accent: "Liefere mit einem Plan.",
    intro: "Deine Idee, deine Repositorys und dein bevorzugter Agent. Specrails führt die Idee vom Gespräch zu einer Spec, auf die ihr euch einigt, und von dort zu einem geprüften Pull Request.",
    workflow: "Arbeitsablauf",
    skip: "Zum Inhalt",
    theme: "Farbschema ändern",
    menu: "Menü öffnen",
    navigation: "Hauptnavigation",
    learn: "Anleitung lesen",
    workflowTitle: "Ein klarer Weg von der Idee zum Pull Request.",
    workflowBody: "Ein Gespräch gibt die Richtung vor. Eine Spec sagt, was am Ende stimmen muss. Ein Agent baut sie und belegt es, mit dir oder allein.",
    steps: [
      {
        title: "Mission starten",
        body: "Sag, was du willst, mit Dateien, Bildern oder einer Aufnahme deiner App. Der Agent sieht sich zuerst dein Projekt an und fragt dann, was nur du entscheiden kannst.",
      },
      {
        title: "Einmal Ja sagen",
        body: "Der Agent schreibt einen Intent auf eine einzige Karte: was gilt, wenn es fertig ist, und was er für dich entschieden hat. Ändere, was du willst; ein Ja macht ihn zur Spec.",
      },
      {
        title: "Live bauen oder auf einem Rail",
        body: "Schau dem Agenten zu und lenke ihn, oder lass ihn allein arbeiten. Verkettete Specs folgen auf einem Branch aufeinander.",
      },
      {
        title: "Prüfen und mergen",
        body: "Jedes Kriterium hat seinen Nachweis, die Prüfungen laufen durch, und ein anderer Agent hat die Spec geprüft. Der Pull Request wartet auf dich.",
      },
    ],
    featureIntro: "Auch die Werkzeuge rund um den Agenten zählen. Verstehe und lenke die Arbeit an einem Ort.",
    features: [
      {
        title: "Ein Projekt, viele Repositorys",
        body: "Frontend, Backend und mehr in einem Projekt. Der Agent findet, welche Repositorys eine Spec berührt, und liefert in jedem einen Pull Request.",
      },
      {
        title: "Ein fortlaufendes Gespräch",
        body: "Sieh der Reihe nach, was der Agent sagt und tut, während er arbeitet. Ergänze jederzeit Kontext, bearbeite oder entferne wartende Nachrichten und lenke ihn, wenn er das unterstützt.",
      },
      {
        title: "Nichts geht ohne Nachweis raus",
        body: "Jede Spec entsteht auf einem eigenen Branch. Vor der Lieferung führt Specrails deine Prüfungen und ein Review aus und gibt zurück, was scheitert.",
      },
      {
        title: "Wissen, was es gekostet hat",
        body: "Ausgaben nach Projekt, Spec und Mission. Setze ein Limit für Tag, Woche oder Monat, und nichts Neues startet, sobald es erreicht ist.",
      },
      {
        title: "Zeige, was du meinst",
        body: "Öffne deine App im Browser, wähle einen Bereich und füge der Mission eine kommentierte Aufnahme hinzu.",
      },
      {
        title: "Platz für konzentrierte Arbeit",
        body: "Vergleiche Missionen in der geteilten Ansicht oder öffne eine in einem eigenen Desktop-Fenster. Beide Gespräche bleiben griffbereit.",
      },
      {
        title: "Erkunde den Code hinter der Arbeit",
        body: "Durchsuche Dateien und Code in deinen Repositorys, prüfe Verlauf und Diffs und lasse die Rolle einer Datei zusammenfassen.",
      },
      {
        title: "Verbinde deinen bestehenden Ablauf",
        body: "Hol Issues aus GitHub oder Jira als Specs herein. Und jeder deiner Agenten kann Specrails über MCP steuern, mit deinem Ja, wo es nötig ist.",
      },
      {
        title: "Deine Agenten, deine Abos",
        body: "Nutze Claude, Codex oder ein lokales Modell, je Mission oder je Spec. Jede Mission zeigt, wie viel von deinem Plan verbraucht ist.",
      },
      {
        title: "Überlass das Bauen einem anderen Computer",
        body: "Mit Specrails Cloud startest du eine Spec am Laptop und lässt sie vom Computer im Büro bauen, mit seinen eigenen Agenten. Jeder Computer macht nur, was du ihm erlaubst.",
      },
    ],
    companionTitle: "Bring die Arbeit vom Handy aus voran.",
    companionBody: "Specrails Companion ist die Handy- und Tablet-App für dein eigenes Specrails Desktop. Antworte dem Agenten, sag Ja zu einem Intent, starte eine Spec oder eine Kette, merge, was bereit ist, und bring wieder in Gang, was gestoppt hat – mit denselben Regeln und Bestätigungen wie in Desktop.",
    companionCta: "Companion öffnen",
    docsTitle: "Verstehe den Ablauf. Mach ihn zu deinem.",
    docsBody: "Praktische Anleitungen für deine erste Mission, das Bauen live oder auf einem Rail, Ketten, Lieferung und die Arbeit vom Handy aus.",
    closing: "Was ist deine nächste Mission?",
    local: "Open Source. Lokaler Arbeitsbereich. Deine Agenten-Abonnements.",
  },
  pt: {
    eyebrow: "SEU ESPAÇO PARA CRIAR SOFTWARE COM AGENTES",
    title: "Comece com uma missão.",
    accent: "Entregue com um plano.",
    intro: "Sua ideia, seus repositórios e seu agente favorito. O Specrails a leva de uma conversa a uma Spec combinada e, daí, a uma pull request verificada.",
    workflow: "Fluxo de trabalho",
    skip: "Ir para o conteúdo",
    theme: "Alterar tema",
    menu: "Abrir menu",
    navigation: "Navegação principal",
    learn: "Explorar o guia",
    workflowTitle: "Um caminho claro da ideia à pull request.",
    workflowBody: "A conversa dá a direção. A Spec diz o que precisa ser verdade no final. Um agente a constrói e comprova, com você presente ou sozinho.",
    steps: [
      {
        title: "Inicie uma missão",
        body: "Diga o que você quer, com arquivos, imagens ou uma captura do seu aplicativo. O agente examina primeiro o seu projeto e depois pergunta o que só você pode decidir.",
      },
      {
        title: "Diga sim uma vez",
        body: "O agente escreve um Intent em um só cartão: o que será verdade quando estiver pronto e o que ele decidiu por você. Mude o que quiser; com um sim, ele se torna uma Spec.",
      },
      {
        title: "Construa ao vivo ou em um rail",
        body: "Acompanhe o agente e oriente-o, ou deixe-o trabalhar sozinho. Encadeie Specs e elas seguem uma após a outra na mesma branch.",
      },
      {
        title: "Revise e faça o merge",
        body: "Cada critério tem sua prova, as verificações passam e outro agente revisou a Spec. A pull request espera por você.",
      },
    ],
    featureIntro: "As ferramentas ao redor do agente também importam. Entenda e oriente o trabalho em um só lugar.",
    features: [
      {
        title: "Um projeto, muitos repositórios",
        body: "Frontend, backend e mais em um só projeto. O agente descobre quais repositórios uma Spec toca e entrega uma pull request em cada um.",
      },
      {
        title: "Uma conversa contínua",
        body: "Veja, em ordem, o que o agente diz e faz enquanto trabalha. Adicione contexto a qualquer momento, edite ou remova mensagens pendentes e oriente-o quando houver suporte.",
      },
      {
        title: "Nada sai sem prova",
        body: "Cada Spec é construída em sua própria branch. O Specrails roda suas verificações e uma revisão antes de entregar, e devolve o que falha.",
      },
      {
        title: "Saiba quanto custou",
        body: "O gasto por projeto, Spec e missão. Defina um limite por dia, semana ou mês, e nada novo começa quando ele é atingido.",
      },
      {
        title: "Mostre o que deseja",
        body: "Navegue pelo seu aplicativo, selecione uma região e anote a captura para a missão.",
      },
      {
        title: "Espaço para se concentrar",
        body: "Compare missões na vista dividida ou abra uma em sua própria janela do Desktop. Mantenha ambas as conversas por perto.",
      },
      {
        title: "Explore o código por trás do trabalho",
        body: "Navegue pelos arquivos dos repositórios, busque código, inspecione histórico e diffs e gere um resumo para entender cada arquivo.",
      },
      {
        title: "Conecte seu fluxo de trabalho",
        body: "Traga issues do GitHub ou do Jira como Specs. E qualquer agente seu pode conduzir o Specrails via MCP, com o seu sim quando for preciso.",
      },
      {
        title: "Seus agentes, suas assinaturas",
        body: "Use Claude, Codex ou um modelo local, e escolha um por missão ou por Spec. Cada missão mostra quanto do seu plano já foi usado.",
      },
      {
        title: "Deixe outro computador construir",
        body: "Com o Specrails Cloud, inicie uma Spec no notebook e deixe o computador do escritório construí-la, com os agentes dele. Cada computador faz só o que você permite.",
      },
    ],
    companionTitle: "Faça o trabalho avançar pelo celular.",
    companionBody: "O Specrails Companion é o app de celular e tablet para o seu próprio Specrails Desktop. Responda ao agente, diga sim a um Intent, inicie uma Spec ou uma cadeia, faça o merge do que está pronto e retome o que parou, com as mesmas regras e confirmações do Desktop.",
    companionCta: "Abrir o Companion",
    docsTitle: "Conheça o fluxo. Adapte ao seu jeito.",
    docsBody: "Guias práticos para sua primeira missão, construção ao vivo ou em um rail, cadeias, entrega e trabalho pelo celular.",
    closing: "Qual será sua próxima missão?",
    local: "Código aberto. Espaço local. Suas assinaturas de agentes.",
  },
  it: {
    eyebrow: "IL TUO SPAZIO PER CREARE SOFTWARE CON GLI AGENTI",
    title: "Inizia con una missione.",
    accent: "Consegna con un piano.",
    intro: "La tua idea, i tuoi repository e il tuo agente preferito. Specrails la porta da una conversazione a una Spec concordata, e da lì a una pull request verificata.",
    workflow: "Flusso di lavoro",
    skip: "Vai al contenuto",
    theme: "Cambia tema",
    menu: "Apri menu",
    navigation: "Navigazione principale",
    learn: "Esplora la guida",
    workflowTitle: "Un percorso chiaro dall’idea alla pull request.",
    workflowBody: "La conversazione dà la direzione. La Spec dice che cosa deve essere vero alla fine. Un agente la costruisce e lo dimostra, con te o da solo.",
    steps: [
      {
        title: "Avvia una missione",
        body: "Di’ cosa vuoi, con file, immagini o una cattura della tua app. L’agente guarda prima il tuo progetto, poi chiede ciò che solo tu puoi decidere.",
      },
      {
        title: "Di’ sì una volta",
        body: "L’agente scrive un Intent su una sola scheda: cosa sarà vero quando sarà fatto e cosa ha deciso per te. Cambia ciò che vuoi; con un sì diventa una Spec.",
      },
      {
        title: "Costruiscila dal vivo o su un rail",
        body: "Guarda l’agente e indirizzalo, oppure lascialo lavorare da solo. Le Spec in catena vanno una dopo l’altra sullo stesso branch.",
      },
      {
        title: "Rivedi e unisci",
        body: "Ogni criterio ha la sua prova, i controlli passano e un altro agente ha rivisto il lavoro. La pull request ti aspetta.",
      },
    ],
    featureIntro: "Anche gli strumenti attorno all’agente contano. Comprendi e orienta il lavoro in un unico spazio.",
    features: [
      {
        title: "Un progetto, molti repository",
        body: "Frontend, backend e altro in un solo progetto. L’agente trova quali repository tocca una Spec e consegna una pull request in ciascuno.",
      },
      {
        title: "Una conversazione continua",
        body: "Vedi in ordine ciò che l’agente dice e fa mentre lavora. Aggiungi contesto quando vuoi, modifica o elimina i messaggi in attesa e guidalo, se il provider lo permette.",
      },
      {
        title: "Nulla esce senza prova",
        body: "Ogni Spec nasce su un branch tutto suo. Prima di consegnare, Specrails esegue i tuoi controlli e una revisione, e rimanda indietro ciò che non passa.",
      },
      {
        title: "Sapere quanto è costato",
        body: "La spesa per progetto, Spec e missione. Imposta un limite per giorno, settimana o mese: quando è raggiunto, non parte nulla di nuovo.",
      },
      {
        title: "Mostra cosa intendi",
        body: "Naviga nell’app, seleziona un’area e annota la cattura per la missione.",
      },
      {
        title: "Spazio per concentrarti",
        body: "Confronta le missioni nella vista divisa o aprine una in una finestra Desktop a parte. Tieni entrambe le conversazioni a portata di mano.",
      },
      {
        title: "Esplora il codice dietro il lavoro",
        body: "Sfoglia i file dei repository, cerca codice, esamina cronologia e diff e genera un riepilogo del ruolo di un file.",
      },
      {
        title: "Collega il tuo flusso di lavoro",
        body: "Importa le issue di GitHub o Jira come Spec. E qualunque tuo agente può guidare Specrails via MCP, con il tuo sì quando serve.",
      },
      {
        title: "I tuoi agenti, i tuoi abbonamenti",
        body: "Usa Claude, Codex o un modello locale, uno per missione o per Spec. Ogni missione mostra quanto hai usato del tuo piano.",
      },
      {
        title: "Fallo costruire a un altro computer",
        body: "Con Specrails Cloud avvii una Spec dal portatile e la fai costruire al computer dell’ufficio, con i suoi agenti. Ogni computer fa solo quello che gli permetti.",
      },
    ],
    companionTitle: "Fai avanzare il lavoro dal telefono.",
    companionBody: "Specrails Companion è l’app per telefono e tablet del tuo Specrails Desktop. Rispondi all’agente, di’ sì a un Intent, avvia una Spec o una catena, unisci ciò che è pronto e fai ripartire ciò che si è fermato, con le stesse regole e conferme di Desktop.",
    companionCta: "Apri Companion",
    docsTitle: "Comprendi il flusso. Fallo tuo.",
    docsBody: "Guide pratiche per la prima missione, la costruzione dal vivo o su un rail, le catene, la consegna e il lavoro dal telefono.",
    closing: "Quale sarà la tua prossima missione?",
    local: "Codice aperto. Spazio locale. I tuoi abbonamenti agli agenti.",
  },
  zh: {
    eyebrow: "与代理一起构建软件的工作空间",
    title: "从一个任务开始。",
    accent: "有计划地交付。",
    intro: "带上你的想法、代码仓库和常用的代理。Specrails 让这个想法从一次对话变成双方认可的 Spec，再变成经过验证的拉取请求。",
    workflow: "工作流程",
    skip: "跳至内容",
    theme: "切换主题",
    menu: "打开菜单",
    navigation: "主导航",
    learn: "阅读指南",
    workflowTitle: "从想法到拉取请求，路径清晰。",
    workflowBody: "对话给出方向，Spec 写明最终必须成立的事。一个代理负责构建并拿出证明，你可以在场，也可以让它独自完成。",
    steps: [
      {
        title: "开始任务",
        body: "说出你想要什么，可附上文件、图片或应用截图。代理会先查看你的项目，只有你能决定的事才来问你。",
      },
      {
        title: "只需同意一次",
        body: "代理把 Intent 写在一张卡片上：完成后什么会成立，以及它替你决定了什么。想改就改；你同意一次，它就成为 Spec。",
      },
      {
        title: "实时构建，或放到 Rail 上",
        body: "看着代理工作并随时引导，或让它独自完成。把 Spec 连成链，它们会在同一分支上依次进行。",
      },
      {
        title: "评审并合并",
        body: "每条标准都有证明，检查全部通过，另一个代理也已评审。拉取请求正等着你。",
      },
    ],
    featureIntro: "代理周边的工具同样重要。在一个空间中理解并指导开发工作。",
    features: [
      {
        title: "一个项目，多个仓库",
        body: "前端、后端等都在同一个项目里。代理会找出 Spec 涉及哪些仓库，并在每个仓库交付一个拉取请求。",
      },
      {
        title: "持续推进的对话",
        body: "代理工作时说了什么、做了什么，都按顺序显示。随时补充上下文，编辑或删除待发消息，在提供商支持时指导它。",
      },
      {
        title: "没有证明，绝不交付",
        body: "每个 Spec 都在自己的分支上构建。交付之前，Specrails 会运行你的检查和一次评审，未通过的会退回修改。",
      },
      {
        title: "清楚花了多少",
        body: "按项目、Spec 和任务查看花费。可设置每日、每周或每月上限，达到后不会再启动新的构建。",
      },
      {
        title: "把想法展示给代理",
        body: "浏览应用、选择区域并标注截图，直接附加到任务。",
      },
      {
        title: "给专注留出空间",
        body: "用拆分视图并排查看任务，或将任务移至独立 Desktop 窗口，让两个对话都触手可及。",
      },
      {
        title: "探索开发背后的代码",
        body: "浏览多个仓库的文件、搜索代码、检查历史与差异，并生成文件摘要以了解其作用。",
      },
      {
        title: "连接现有工作方式",
        body: "把 GitHub 或 Jira 的 issue 作为 Spec 带进来。你的任何代理都能通过 MCP 操作 Specrails，需要你同意的仍由你决定。",
      },
      {
        title: "你的代理，你的订阅",
        body: "使用 Claude、Codex 或本地模型，可按任务或 Spec 分别选择。每个任务都会显示套餐已用多少。",
      },
      {
        title: "让另一台电脑来构建",
        body: "有了 Specrails Cloud，你可以在笔记本上启动一个 Spec，让办公室的电脑用它自己的代理来构建。每台电脑只做你允许的事。",
      },
    ],
    companionTitle: "在手机上，让工作持续推进。",
    companionBody: "Specrails Companion 是你自己的 Specrails Desktop 的手机和平板应用。回复代理、同意 Intent、启动 Spec 或链、合并已就绪的工作、让停下来的继续，规则和确认步骤与 Desktop 完全一致。",
    companionCta: "打开 Companion",
    docsTitle: "理解流程，让它适合你。",
    docsBody: "实用指南：第一个任务、实时或在 Rail 上构建、链、交付，以及用手机工作。",
    closing: "你的下一个任务是什么？",
    local: "开源。本地工作空间。使用你的代理订阅。",
  },
  ja: {
    eyebrow: "エージェントとソフトウェアを作るワークスペース",
    title: "ミッションから始める。",
    accent: "計画を持って届ける。",
    intro: "アイデア、リポジトリ、お気に入りのエージェントを持ち寄りましょう。会話から合意した Spec へ、そして検証済みのプルリクエストまで、Specrails が導きます。",
    workflow: "ワークフロー",
    skip: "本文へ移動",
    theme: "テーマを変更",
    menu: "メニューを開く",
    navigation: "メインナビゲーション",
    learn: "ガイドを読む",
    workflowTitle: "アイデアからプルリクエストまで、明快な道筋。",
    workflowBody: "会話が方向を決め、Spec が最後に成り立つべきことを示します。1つのエージェントが、あなたと一緒に、または単独で実装し、証明します。",
    steps: [
      {
        title: "ミッションを開始",
        body: "ファイルや画像、アプリのキャプチャを添えて、やりたいことを伝えます。エージェントはまずプロジェクトを調べ、あなたにしか決められないことだけを尋ねます。",
      },
      {
        title: "「はい」は一度だけ",
        body: "エージェントが一枚のカードに Intent を書きます。完了したときに何が成り立つか、あなたに代わって何を決めたか。直したいところは直し、一度「はい」と答えれば Spec になります。",
      },
      {
        title: "ライブで、またはレールで実装する",
        body: "エージェントを見ながら導くことも、任せることもできます。チェーンにした Spec は、1つのブランチで順番に進みます。",
      },
      {
        title: "レビューしてマージする",
        body: "すべての基準に証明があり、チェックに合格し、別のエージェントがレビュー済みです。プルリクエストがあなたを待っています。",
      },
    ],
    featureIntro: "エージェントを取り巻くツールも重要です。一か所で作業を理解し、方向づけられます。",
    features: [
      {
        title: "一つのプロジェクト、複数のリポジトリ",
        body: "フロントエンドもバックエンドも1つのプロジェクトに。エージェントが Spec に関わるリポジトリを見つけ、それぞれにプルリクエストを届けます。",
      },
      {
        title: "続けられる会話",
        body: "エージェントの言葉と作業が、起きた順に見えます。いつでも情報を追加し、待機中のメッセージを編集・削除し、対応エージェントに追加指示を送れます。",
      },
      {
        title: "証明なしには何も出さない",
        body: "Spec はそれぞれ専用のブランチで実装されます。納品の前に Specrails がチェックとレビューを行い、不合格のものは差し戻します。",
      },
      {
        title: "いくらかかったかが分かる",
        body: "プロジェクト、Spec、ミッション別の支出。1日、1週間、1か月の上限を決めておけば、達したあとに新しい実装は始まりません。",
      },
      {
        title: "意図を視覚で伝える",
        body: "アプリを開き、領域を選択して画像に注釈を付け、ミッションに添付します。",
      },
      {
        title: "集中できる作業空間",
        body: "分割表示でミッションを並べて比較したり、独立した Desktop ウィンドウで開いたりできます。両方の会話を手元に。",
      },
      {
        title: "作業の裏にあるコードを探索",
        body: "リポジトリのファイルを参照し、コード検索、履歴・差分の確認、ファイルの役割の要約ができます。",
      },
      {
        title: "既存のワークフローと接続",
        body: "GitHub や Jira の課題を Spec として取り込めます。あなたのエージェントも MCP で Specrails を操作でき、必要なところではあなたの承認を求めます。",
      },
      {
        title: "あなたのエージェント、あなたのサブスクリプション",
        body: "Claude、Codex、ローカルモデルを、ミッションや Spec ごとに選べます。プランの使用量は各ミッションに表示されます。",
      },
      {
        title: "別のコンピューターに任せる",
        body: "Specrails Cloud なら、ノートパソコンから Spec を開始し、オフィスのコンピューターのエージェントに実装させられます。どのコンピューターも、許可したことだけを行います。",
      },
    ],
    companionTitle: "スマートフォンから、仕事を前へ。",
    companionBody: "Specrails Companion は、あなたの Specrails Desktop のためのスマートフォン・タブレット用アプリです。エージェントへの返答、Intent の承認、Spec やチェーンの起動、準備ができたもののマージ、止まったものの再開まで、Desktop と同じルールと確認のもとで行えます。",
    companionCta: "Companion を開く",
    docsTitle: "流れを理解し、自分のものに。",
    docsBody: "最初のミッション、ライブとレールでの実装、チェーン、納品、スマートフォンでの作業までの実践ガイド。",
    closing: "次のミッションは何ですか？",
    local: "オープンソース。ローカルの作業空間。エージェントは自分のサブスクリプションで。",
  },
};
