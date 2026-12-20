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
  explore: string;
  workflow: string;
  skip: string;
  theme: string;
  menu: string;
  navigation: string;
  learn: string;
  workflowTitle: string;
  workflowBody: string;
  steps: [Feature, Feature, Feature, Feature];
  featureTitle: string;
  featureIntro: string;
  features: Feature[];
  chainTitle: string;
  chainNote: string;
  companionTitle: string;
  companionBody: string;
  companionCta: string;
  companionNote: string;
  docsTitle: string;
  docsBody: string;
  closing: string;
  local: string;
}
const en: ProductCopy = {
  eyebrow: "YOUR WORKSPACE FOR AGENTIC SOFTWARE",
  title: "Start with a mission.",
  accent: "Ship with a plan.",
  intro:
    "Bring your idea, your repositories and your favorite agent. Specrails connects the conversation, the spec and the work — all the way to review.",
  explore: "Try the live demos",
  workflow: "Workflow",
  skip: "Skip to content",
  theme: "Change color theme",
  menu: "Open menu",
  navigation: "Main navigation",
  learn: "Explore the guide",
  workflowTitle: "A clear path from idea to implementation.",
  workflowBody:
    "Before anything is built, the agent writes down what you want as an Intent. When it is complete and you have accepted it, you save it as a Spec: from then on it is what the agent builds, and its criteria change only by amendment.",
  steps: [
    {
      title: "Start a mission",
      body: "Describe the outcome. Add project, file and browser context to the conversation.",
    },
    {
      title: "Make it a spec",
      body: "Accept the criteria, settle open questions and choose Save as Spec.",
    },
    {
      title: "Build a Spec live or alone",
      body: "Build live or launch on a rail with time and spending limits.",
    },
    {
      title: "Review and deliver",
      body: "Check the evidence and independent review. Approve live delivery. On a rail the agent opens the draft PR automatically. You decide when to merge.",
    },
  ],
  featureTitle: "The context you need. The control you expect.",
  featureIntro:
    "Everything around the agent matters, too. Specrails keeps the tools for understanding and directing the work close at hand.",
  features: [
    {
      title: "One project, many repositories",
      body: "Use one Spec when a change crosses repository boundaries, such as an API endpoint and the client that consumes it.",
    },
    {
      title: "A conversation that keeps moving",
      body: "Send more context during execution. Edit pending messages, remove them or steer the active agent when supported.",
    },
    {
      title: "Isolated work, deliberate delivery",
      body: "Use worktrees to keep implementations separate. Review the diff and choose the next step from the mission.",
    },
    {
      title: "See beyond the progress indicator",
      body: "When an agent starts something that keeps running, such as your app's server, Specrails keeps track of it: you can read its output, open the app and stop it.",
    },
    {
      title: "Show the agent what you mean",
      body: "Browse your app, select a region and annotate the capture. Attach visual context directly to the mission. Attachments do not work with local engines.",
    },
    {
      title: "Make room for focused work",
      body: "Compare missions side by side with Split View, or detach one into its own Desktop window. Keep both conversations within reach.",
    },
    {
      title: "Explore the code behind the work",
      body: "Browse files across repositories, search code, inspect history and diffs, and generate a file summary to understand its role.",
    },
    {
      title: "Connect your existing workflow",
      body: "Use local specs and configured GitHub or Jira integrations. The Specrails MCP gives mission agents tools to inspect context and operate project workflows.",
    },
    { title: "Connect an AI provider", body: "Specrails works with the AI you already have: a coding CLI signed in on your computer (Claude Code, Codex, Gemini or Kimi), or a model you run yourself. Your provider account and its billing stay yours." },
  ],
  chainTitle: "Chains",
  chainNote:
    "A chain is several saved Specs, in order, launched at once. They are built one after another on one branch and end in one pull request, with a section for each Spec.",
  companionTitle: "Keep the work moving from your phone.",
  companionBody:
    "PWA 1.0.1+5 and Desktop 4.0.0 have different command sets. Only use controls supported by both versions and your permissions. Save Specs, manage chains, recover work and merge on Desktop. After reconnecting, check receipt there before resending.",
  companionCta: "Open Companion",
  companionNote:
    "Companion pairs with your Desktop over an encrypted direct connection: no cloud workspace, no Companion account. Desktop does the work, must stay on and needs its latest release. Notifications are local, while the app is open.",
  docsTitle: "Understand the workflow. Make it your own.",
  docsBody:
    "Specrails turns what you want into a change you can check. You talk with an agent in a mission until what you want is clear, save it as a Spec, and one agent builds it in its own copy of your code until it is delivered as a pull request.",
  closing: "What will your next mission be?",
  local: "Open source. Local workspace. Your agent subscriptions.",
};
const es: ProductCopy = {
  eyebrow: "TU ESPACIO PARA CREAR SOFTWARE CON AGENTES",
  title: "Empieza con una misión.",
  accent: "Entrega con un plan.",
  intro:
    "Trae tu idea, tus repositorios y tu agente favorito. Specrails conecta la conversación, la spec y el trabajo hasta la revisión final.",
  explore: "Prueba las demos",
  workflow: "Flujo de trabajo",
  skip: "Saltar al contenido",
  theme: "Cambiar tema de color",
  menu: "Abrir menú",
  navigation: "Navegación principal",
  learn: "Explorar la guía",
  workflowTitle: "Un camino claro de la idea a la implementación.",
  workflowBody:
    "Antes de construir nada, el agente pone por escrito lo que quieres como un Intent. Cuando está completo y lo has aceptado, lo guardas como Spec: desde ese momento es lo que el agente construye, y sus criterios solo cambian mediante una enmienda.",
  steps: [
    {
      title: "Inicia una misión",
      body: "Describe el resultado. Añade contexto del proyecto, archivos y navegador a la conversación.",
    },
    {
      title: "Conviértela en una spec",
      body: "Acepta los criterios, resuelve las preguntas y elige Guardar como Spec.",
    },
    {
      title: "Construye una Spec en vivo o sola",
      body: "Construye en vivo o lanza en un rail con límites de tiempo y gasto.",
    },
    {
      title: "Revisa y entrega",
      body: "Comprueba las pruebas y la revisión independiente. En vivo apruebas la entrega. En un rail el agente abre la PR en borrador automáticamente. Tú decides cuándo fusionar.",
    },
  ],
  featureTitle: "El contexto que necesitas. El control que esperas.",
  featureIntro:
    "Todo lo que rodea al agente también importa. Specrails reúne las herramientas para entender y dirigir el trabajo.",
  features: [
    {
      title: "Un proyecto, muchos repositorios",
      body: "Usa una sola Spec cuando un cambio cruza los límites entre repositorios, como un endpoint de API y el cliente que lo consume.",
    },
    {
      title: "Una conversación que sigue contigo",
      body: "Añade contexto durante la ejecución. Edita o borra mensajes pendientes, o guía al agente activo cuando el proveedor lo permita.",
    },
    {
      title: "Trabajo aislado, entrega consciente",
      body: "Separa las implementaciones con worktrees. Revisa el diff y elige el siguiente paso desde la misión.",
    },
    {
      title: "Más allá del indicador de progreso",
      body: "Cuando un agente inicia algo que sigue funcionando, como el servidor de tu app, Specrails le sigue la pista: puedes leer su salida, abrir la app y detenerlo.",
    },
    {
      title: "Enséñale al agente lo que quieres",
      body: "Navega por tu aplicación, selecciona una región y anota la captura. Adjunta contexto visual directamente a la misión. Los adjuntos no funcionan con motores locales.",
    },
    {
      title: "Espacio para concentrarte",
      body: "Compara misiones con Split View o abre una en su propia ventana de Desktop. Ten ambas conversaciones a mano.",
    },
    {
      title: "Explora el c\u00F3digo detr\u00E1s del trabajo",
      body: "Navega por los archivos de tus repositorios, busca c\u00F3digo, inspecciona el historial y los diffs, y genera un resumen para entender cada archivo.",
    },
    {
      title: "Conecta tu forma de trabajar",
      body: "Usa specs locales y las integraciones configuradas de GitHub o Jira. El MCP de Specrails ofrece al agente herramientas para consultar contexto y operar los flujos del proyecto.",
    },
    { title: "Conecta un proveedor de IA", body: "Specrails funciona con la IA que ya tienes: un CLI de programación con la sesión iniciada en tu ordenador (Claude Code, Codex, Gemini o Kimi), o un modelo que ejecutas tú mismo. Tu cuenta del proveedor y su facturación siguen siendo tuyas." },
  ],
  chainTitle: "Cadenas",
  chainNote:
    "Una cadena son varias Specs guardadas, en orden, lanzadas a la vez. Se construyen una detrás de otra en una rama y terminan en una sola pull request, con una sección para cada Spec.",
  companionTitle: "Que el trabajo siga avanzando desde tu móvil.",
  companionBody:
    "La PWA 1.0.1+5 y Desktop 4.0.0 usan catálogos de comandos distintos. Usa solo controles compatibles con ambas versiones y tus permisos. Guarda Specs, gestiona cadenas, recupera el trabajo y fusiona en Desktop. Tras reconectar, comprueba allí la recepción antes de reenviar.",
  companionCta: "Abrir Companion",
  companionNote:
    "Companion se vincula con tu Desktop mediante una conexión directa cifrada: sin espacio de trabajo en la nube y sin cuenta de Companion. Desktop hace el trabajo, debe seguir encendido y necesita su última versión. Las notificaciones son locales, mientras la app está abierta.",
  docsTitle: "Conoce el flujo. Adáptalo a ti.",
  docsBody:
    "Specrails convierte lo que quieres en un cambio que puedes comprobar. Hablas con un agente en una misión hasta que lo que quieres está claro, lo guardas como una Spec, y un agente la construye en su propia copia de tu código hasta entregarla como una pull request.",
  closing: "¿Cuál será tu próxima misión?",
  local:
    "Código abierto. Espacio de trabajo local. Tus suscripciones de agentes.",
};
const fr: ProductCopy = {
  eyebrow: "VOTRE ESPACE DE DÉVELOPPEMENT AVEC DES AGENTS",
  title: "Commencez par une mission.",
  accent: "Livrez avec un plan.",
  intro:
    "Votre idée, vos dépôts et votre agent préféré. Specrails relie la conversation, la spec et le travail jusqu’à la revue.",
  explore: "Essayer les démos",
  workflow: "Méthode",
  skip: "Aller au contenu",
  theme: "Changer de thème",
  menu: "Ouvrir le menu",
  navigation: "Navigation principale",
  learn: "Explorer le guide",
  workflowTitle: "Un chemin clair de l’idée à l’implémentation.",
  workflowBody:
    "Avant que quoi que ce soit soit construit, l'agent écrit ce que vous voulez sous forme d'Intent. Quand il est complet et que vous l'avez accepté, vous l'enregistrez comme Spec : à partir de là, c'est ce que l'agent construit, et ses critères ne changent que par amendement.",
  steps: [
    {
      title: "Lancez une mission",
      body: "Décrivez le résultat et ajoutez le contexte du projet, des fichiers et du navigateur.",
    },
    {
      title: "Écrivez une spec",
      body: "Acceptez les critères, réglez les questions et choisissez Enregistrer comme Spec.",
    },
    {
      title: "Construire une Spec en direct ou seul",
      body: "Construisez en direct ou lancez sur un rail avec des limites de durée et de dépenses.",
    },
    {
      title: "Vérifiez et livrez",
      body: "Consultez les preuves et la revue indépendante. En direct, approuvez la livraison. Sur un rail, l’agent ouvre automatiquement la PR en brouillon. Vous décidez de la fusion.",
    },
  ],
  featureTitle: "Le contexte nécessaire. Le contrôle attendu.",
  featureIntro:
    "Les outils autour de l’agent comptent aussi. Gardez tout le nécessaire pour comprendre et orienter son travail.",
  features: [
    {
      title: "Un projet, plusieurs dépôts",
      body: "Utilisez une seule Spec quand un changement traverse les frontières entre dépôts, comme un endpoint d'API et le client qui le consomme.",
    },
    {
      title: "Une conversation continue",
      body: "Ajoutez du contexte en cours d’exécution. Modifiez ou supprimez les messages en attente et guidez l’agent lorsque le fournisseur le permet.",
    },
    {
      title: "Travail isolé, livraison choisie",
      body: "Isolez les implémentations dans des worktrees. Examinez le diff et choisissez la suite depuis la mission.",
    },
    {
      title: "Au-delà de la progression",
      body: "Quand un agent lance quelque chose qui continue de tourner, comme le serveur de votre app, Specrails le suit : vous pouvez lire sa sortie, ouvrir l'app et l'arrêter.",
    },
    {
      title: "Montrez votre intention",
      body: "Naviguez dans l’application, sélectionnez une zone et annotez la capture pour la mission. Les pièces jointes ne fonctionnent pas avec les moteurs locaux.",
    },
    {
      title: "De l’espace pour se concentrer",
      body: "Comparez les missions avec Split View ou détachez-en une dans sa propre fenêtre Desktop. Gardez les deux conversations à portée de main.",
    },
    {
      title: "Explorez le code derri\u00E8re le travail",
      body: "Parcourez les fichiers des d\u00E9p\u00F4ts, recherchez du code, examinez l\u2019historique et les diffs, et g\u00E9n\u00E9rez un r\u00E9sum\u00E9 du r\u00F4le d\u2019un fichier.",
    },
    {
      title: "Connectez votre m\u00E9thode",
      body: "Utilisez les specs locales et les int\u00E9grations GitHub ou Jira configur\u00E9es. Le MCP Specrails fournit aux agents des outils de contexte et de gestion des workflows.",
    },
    { title: "Connecter un fournisseur d'IA", body: "Specrails fonctionne avec l'IA que vous avez déjà : une CLI de code connectée sur votre ordinateur (Claude Code, Codex, Gemini ou Kimi), ou un modèle que vous faites tourner vous-même. Votre compte chez le fournisseur et sa facturation restent les vôtres." },
  ],
  chainTitle: "Chaînes",
  chainNote:
    "Une chaîne est un ensemble de Specs enregistrées, dans un ordre donné, lancées d'un coup. Elles sont construites l'une après l'autre sur une seule branche et se terminent par une seule pull request, avec une section par Spec.",
  companionTitle: "Faites avancer le travail depuis votre téléphone.",
  companionBody:
    "La PWA 1.0.1+5 et Desktop 4.0.0 ont des commandes différentes. Utilisez celles que vos droits et les deux versions autorisent. Enregistrez les Specs, gérez les chaînes, reprenez le travail et fusionnez sur Desktop. Après reconnexion, vérifiez la réception avant de renvoyer.",
  companionCta: "Ouvrir Companion",
  companionNote:
    "Companion s’associe à votre Desktop par une connexion directe chiffrée : pas d’espace de travail dans le cloud, pas de compte Companion. Desktop fait le travail, doit rester allumé et nécessite sa dernière version. Les notifications sont locales, tant que l’app est ouverte.",
  docsTitle: "Comprenez la méthode. Adaptez-la.",
  docsBody:
    "Specrails transforme ce que vous voulez en un changement que vous pouvez vérifier. Vous parlez avec un agent dans une mission jusqu'à ce que ce que vous voulez soit clair, vous l'enregistrez comme Spec, et un agent la construit dans sa propre copie de votre code jusqu'à la livrer sous forme de pull request.",
  closing: "Quelle sera votre prochaine mission ?",
  local: "Code ouvert. Espace local. Vos abonnements aux agents.",
};
const de: ProductCopy = {
  eyebrow: "DEIN ARBEITSPLATZ FÜR SOFTWARE MIT AGENTEN",
  title: "Starte mit einer Mission.",
  accent: "Liefere mit einem Plan.",
  intro:
    "Deine Idee, deine Repositories und dein bevorzugter Agent. Specrails verbindet Gespräch, Spec und Umsetzung bis zum Review.",
  explore: "Demos ausprobieren",
  workflow: "Arbeitsablauf",
  skip: "Zum Inhalt",
  theme: "Farbschema ändern",
  menu: "Menü öffnen",
  navigation: "Hauptnavigation",
  learn: "Anleitung lesen",
  workflowTitle: "Ein klarer Weg von der Idee zur Umsetzung.",
  workflowBody:
    "Bevor etwas gebaut wird, schreibt der Agent als Intent auf, was du willst. Ist er vollständig und hast du ihn angenommen, speicherst du ihn als Spec: Ab dann ist sie das, was der Agent baut, und ihre Kriterien ändern sich nur noch per Änderungsantrag.",
  steps: [
    {
      title: "Mission starten",
      body: "Beschreibe das Ergebnis und ergänze Kontext aus Projekt, Dateien und Browser.",
    },
    {
      title: "Spec erstellen",
      body: "Akzeptiere die Kriterien, kläre offene Fragen und wähle Als Spec speichern.",
    },
    {
      title: "Eine Spec live oder allein bauen",
      body: "Baue live oder starte auf einem Rail mit Zeit- und Ausgabenlimit.",
    },
    {
      title: "Prüfen und liefern",
      body: "Prüfe Nachweise und unabhängiges Review. Live bestätigst du die Lieferung. Auf einem Rail öffnet der Agent automatisch einen PR-Entwurf. Du entscheidest über den Merge.",
    },
  ],
  featureTitle: "Der nötige Kontext. Die erwartete Kontrolle.",
  featureIntro:
    "Auch die Werkzeuge rund um den Agenten zählen. Verstehe und lenke die Arbeit an einem Ort.",
  features: [
    {
      title: "Ein Projekt, viele Repositories",
      body: "Nutze eine einzige Spec, wenn eine Änderung über Repository-Grenzen geht, etwa ein API-Endpunkt und der Client, der ihn nutzt.",
    },
    {
      title: "Ein fortlaufendes Gespräch",
      body: "Ergänze während der Ausführung Kontext. Bearbeite oder entferne wartende Nachrichten und lenke unterstützte Agenten.",
    },
    {
      title: "Isoliert arbeiten, bewusst integrieren",
      body: "Trenne Umsetzungen mit Worktrees. Prüfe den Diff und wähle den nächsten Schritt in der Mission.",
    },
    {
      title: "Mehr als ein Fortschrittsbalken",
      body: "Startet ein Agent etwas, das weiterläuft, etwa den Server deiner App, behält Specrails es im Blick: Du kannst seine Ausgabe lesen, die App öffnen und es stoppen.",
    },
    {
      title: "Zeige, was du meinst",
      body: "Öffne deine App im Browser, wähle einen Bereich und füge der Mission eine kommentierte Aufnahme hinzu. Anhänge funktionieren mit lokalen Engines nicht.",
    },
    {
      title: "Platz für konzentrierte Arbeit",
      body: "Vergleiche Missionen mit Split View oder öffne eine in einem eigenen Desktop-Fenster. Beide Gespräche bleiben griffbereit.",
    },
    {
      title: "Erkunde den Code hinter der Arbeit",
      body: "Durchsuche Dateien und Code in deinen Repositories, pr\u00FCfe Verlauf und Diffs und lasse die Rolle einer Datei zusammenfassen.",
    },
    {
      title: "Verbinde deinen bestehenden Ablauf",
      body: "Nutze lokale Specs und konfigurierte GitHub- oder Jira-Integrationen. Specrails MCP gibt Agenten Werkzeuge f\u00FCr Projektkontext und Arbeitsabl\u00E4ufe.",
    },
    { title: "Einen KI-Anbieter verbinden", body: "Specrails arbeitet mit der KI, die du schon hast: einer Coding-CLI, die auf deinem Computer angemeldet ist (Claude Code, Codex, Gemini oder Kimi), oder einem Modell, das du selbst betreibst. Dein Konto beim Anbieter und seine Abrechnung bleiben deine." },
  ],
  chainTitle: "Ketten",
  chainNote:
    "Eine Kette sind mehrere gespeicherte Specs in einer Reihenfolge, die auf einmal gestartet werden. Sie werden nacheinander auf einem Branch gebaut und enden in einem Pull Request, mit einem Abschnitt pro Spec.",
  companionTitle: "Bring die Arbeit vom Handy aus voran.",
  companionBody:
    "PWA 1.0.1+5 und Desktop 4.0.0 haben unterschiedliche Befehle. Nutze nur Funktionen, die beide Versionen und deine Rechte erlauben. Speichere Specs, verwalte Ketten, setze die Arbeit fort und führe Änderungen in Desktop zusammen. Prüfe nach Verbindungsabbrüchen vor erneutem Senden den Empfang.",
  companionCta: "Companion öffnen",
  companionNote:
    "Companion koppelt sich über eine verschlüsselte Direktverbindung mit deinem Desktop: kein Cloud-Workspace, kein Companion-Konto. Desktop erledigt die Arbeit, muss eingeschaltet bleiben und braucht die neueste Version. Benachrichtigungen sind lokal, solange die App geöffnet ist.",
  docsTitle: "Verstehe den Ablauf. Mach ihn zu deinem.",
  docsBody:
    "Specrails macht aus dem, was du willst, eine Änderung, die du prüfen kannst. Du sprichst in einer Mission mit einem Agenten, bis klar ist, was du willst, speicherst es als Spec, und ein Agent baut sie in seiner eigenen Kopie deines Codes, bis sie als Pull Request geliefert ist.",
  closing: "Was ist deine nächste Mission?",
  local: "Open Source. Lokaler Arbeitsbereich. Deine Agenten-Abonnements.",
};
const pt: ProductCopy = {
  eyebrow: "SEU ESPAÇO PARA CRIAR SOFTWARE COM AGENTES",
  title: "Comece com uma missão.",
  accent: "Entregue com um plano.",
  intro:
    "Sua ideia, seus repositórios e seu agente favorito. O Specrails conecta a conversa, a spec e o trabalho até a revisão.",
  explore: "Experimente as demos",
  workflow: "Fluxo de trabalho",
  skip: "Ir para o conteúdo",
  theme: "Alterar tema",
  menu: "Abrir menu",
  navigation: "Navegação principal",
  learn: "Explorar o guia",
  workflowTitle: "Um caminho claro da ideia à implementação.",
  workflowBody:
    "Antes de se construir seja o que for, o agente escreve o que quer como um Intent. Quando estiver completo e o tiver aceitado, guarde-o como Spec: a partir daí é isso que o agente constrói, e os seus critérios só mudam por emenda.",
  steps: [
    {
      title: "Inicie uma missão",
      body: "Descreva o resultado e adicione contexto do projeto, dos arquivos e do navegador.",
    },
    {
      title: "Crie uma spec",
      body: "Aceite os critérios, resolva as questões e escolha Guardar como Spec.",
    },
    {
      title: "Construir uma Spec em direto ou sozinha",
      body: "Construa em direto ou lance num rail com limites de tempo e gastos.",
    },
    {
      title: "Revise e entregue",
      body: "Verifique as provas e a revisão independente. Em direto aprova a entrega. Num rail o agente abre automaticamente a PR em rascunho. Decide quando integrar.",
    },
  ],
  featureTitle: "O contexto necessário. O controle esperado.",
  featureIntro:
    "As ferramentas ao redor do agente também importam. Entenda e oriente o trabalho em um só lugar.",
  features: [
    {
      title: "Um projeto, muitos repositórios",
      body: "Use uma só Spec quando uma alteração atravessa os limites entre repositórios, como um endpoint de uma API e o cliente que o consome.",
    },
    {
      title: "Uma conversa contínua",
      body: "Adicione contexto durante a execução. Edite ou remova mensagens pendentes e oriente o agente quando houver suporte.",
    },
    {
      title: "Trabalho isolado, entrega consciente",
      body: "Separe implementações com worktrees. Revise o diff e escolha o próximo passo na missão.",
    },
    {
      title: "Além do indicador de progresso",
      body: "Quando um agente inicia algo que fica a correr, como o servidor da sua app, o Specrails acompanha-o: pode ler a saída, abrir a app e pará-lo.",
    },
    {
      title: "Mostre o que deseja",
      body: "Navegue pela aplicação, selecione uma região e anote a captura para a missão. Os anexos não funcionam com motores locais.",
    },
    {
      title: "Espaço para se concentrar",
      body: "Compare missões com Split View ou destaque uma para a sua própria janela de Desktop. Mantenha ambas as conversas por perto.",
    },
    {
      title: "Explore o c\u00F3digo por tr\u00E1s do trabalho",
      body: "Navegue pelos arquivos dos reposit\u00F3rios, busque c\u00F3digo, inspecione hist\u00F3rico e diffs e gere um resumo para entender cada arquivo.",
    },
    {
      title: "Conecte seu fluxo de trabalho",
      body: "Use specs locais e integra\u00E7\u00F5es configuradas de GitHub ou Jira. O MCP do Specrails oferece ferramentas de contexto e opera\u00E7\u00E3o dos fluxos do projeto aos agentes.",
    },
    { title: "Ligar um fornecedor de IA", body: "O Specrails funciona com a IA que já tem: uma CLI de programação com sessão iniciada no seu computador (Claude Code, Codex, Gemini ou Kimi), ou um modelo que você mesmo execute. A sua conta no fornecedor e a respetiva faturação continuam a ser suas." },
  ],
  chainTitle: "Cadeias",
  chainNote:
    "Uma cadeia são várias Specs guardadas, por ordem, lançadas de uma vez. São construídas umas a seguir às outras num só ramo e acabam num só pull request, com uma secção para cada Spec.",
  companionTitle: "Faça o trabalho avançar pelo celular.",
  companionBody:
    "A PWA 1.0.1+5 e o Desktop 4.0.0 têm comandos diferentes. Use apenas os permitidos pelas duas versões e pelas suas permissões. Guarde Specs, gira cadeias, retome o trabalho e faça a integração no Desktop. Após voltar a ligar, confirme a receção antes de reenviar.",
  companionCta: "Abrir Companion",
  companionNote:
    "O Companion se conecta ao seu Desktop por uma ligação direta criptografada: sem espaço de trabalho na nuvem, sem conta do Companion. O Desktop faz o trabalho, precisa ficar ligado e exige a versão mais recente. As notificações são locais, enquanto o app está aberto.",
  docsTitle: "Conheça o fluxo. Adapte ao seu jeito.",
  docsBody:
    "O Specrails transforma o que quer numa alteração que pode verificar. Conversa com um agente numa missão até o que quer ficar claro, guarda-o como uma Spec, e um agente constrói-a na sua própria cópia do seu código até a entregar como um pull request.",
  closing: "Qual será sua próxima missão?",
  local: "Código aberto. Espaço local. Suas assinaturas de agentes.",
};
const it: ProductCopy = {
  eyebrow: "IL TUO SPAZIO PER CREARE SOFTWARE CON GLI AGENTI",
  title: "Inizia con una missione.",
  accent: "Consegna con un piano.",
  intro:
    "La tua idea, i tuoi repository e il tuo agente preferito. Specrails collega la conversazione, la spec e il lavoro fino alla revisione.",
  explore: "Prova le demo",
  workflow: "Flusso di lavoro",
  skip: "Vai al contenuto",
  theme: "Cambia tema",
  menu: "Apri menu",
  navigation: "Navigazione principale",
  learn: "Esplora la guida",
  workflowTitle: "Un percorso chiaro dall’idea all’implementazione.",
  workflowBody:
    "Prima che qualsiasi cosa venga costruita, l’agente mette per iscritto ciò che vuoi come Intent. Quando è completo e lo hai accettato, lo salvi come Spec: da quel momento è ciò che l’agente costruisce, e i suoi criteri cambiano solo tramite emendamento.",
  steps: [
    {
      title: "Avvia una missione",
      body: "Descrivi il risultato e aggiungi contesto da progetto, file e browser.",
    },
    {
      title: "Crea una spec",
      body: "Accetta i criteri, risolvi le domande e scegli Salva come Spec.",
    },
    {
      title: "Costruire una Spec dal vivo o da sola",
      body: "Costruisci dal vivo o avvia su un rail con limiti di tempo e spesa.",
    },
    {
      title: "Rivedi e consegna",
      body: "Controlla le prove e la revisione indipendente. Dal vivo approvi la consegna. Su un rail l’agente apre automaticamente la PR in bozza. Decidi tu quando fare il merge.",
    },
  ],
  featureTitle: "Il contesto necessario. Il controllo atteso.",
  featureIntro:
    "Anche gli strumenti attorno all’agente contano. Comprendi e orienta il lavoro in un unico spazio.",
  features: [
    {
      title: "Un progetto, molti repository",
      body: "Usa una sola Spec quando una modifica attraversa i confini tra repository, per esempio un endpoint di API e il client che lo usa.",
    },
    {
      title: "Una conversazione continua",
      body: "Aggiungi contesto durante l’esecuzione. Modifica o elimina messaggi in attesa e guida gli agenti supportati.",
    },
    {
      title: "Lavoro isolato, consegna consapevole",
      body: "Separa le implementazioni con worktree. Rivedi il diff e scegli il prossimo passo nella missione.",
    },
    {
      title: "Oltre la barra di avanzamento",
      body: "Quando un agente avvia qualcosa che resta in esecuzione, come il server della tua app, Specrails ne tiene traccia: puoi leggerne l’output, aprire l’app e fermarla.",
    },
    {
      title: "Mostra cosa intendi",
      body: "Naviga nell’app, seleziona una regione e annota la cattura per la missione. Gli allegati non funzionano con i motori locali.",
    },
    {
      title: "Spazio per concentrarti",
      body: "Confronta le missioni con Split View o aprine una nella propria finestra Desktop. Tieni entrambe le conversazioni a portata di mano.",
    },
    {
      title: "Esplora il codice dietro il lavoro",
      body: "Sfoglia i file dei repository, cerca codice, esamina cronologia e diff e genera un riepilogo del ruolo di un file.",
    },
    {
      title: "Collega il tuo flusso di lavoro",
      body: "Usa spec locali e integrazioni GitHub o Jira configurate. Il MCP Specrails offre agli agenti strumenti per il contesto e i flussi del progetto.",
    },
    { title: "Collegare un provider di IA", body: "Specrails funziona con l’IA che hai già: una CLI di programmazione con accesso effettuato sul tuo computer (Claude Code, Codex, Gemini o Kimi), oppure un modello che esegui tu. L’account del provider e la sua fatturazione restano tuoi." },
  ],
  chainTitle: "Le catene",
  chainNote:
    "Una catena è un insieme di Spec salvate, in ordine, lanciate insieme. Vengono costruite una dopo l’altra su un solo branch e finiscono in una sola pull request, con una sezione per ogni Spec.",
  companionTitle: "Fai avanzare il lavoro dal telefono.",
  companionBody:
    "La PWA 1.0.1+5 e Desktop 4.0.0 hanno comandi diversi. Usa solo quelli consentiti dai tuoi permessi e da entrambe le versioni. Salva le Spec, gestisci le catene, riprendi il lavoro e fai il merge su Desktop. Dopo la riconnessione verifica la ricezione prima di reinviare.",
  companionCta: "Apri Companion",
  companionNote:
    "Companion si abbina al tuo Desktop tramite una connessione diretta cifrata: nessuno spazio di lavoro nel cloud, nessun account Companion. Desktop fa il lavoro, deve restare acceso e richiede l’ultima versione. Le notifiche sono locali, mentre l’app è aperta.",
  docsTitle: "Comprendi il flusso. Fallo tuo.",
  docsBody:
    "Specrails trasforma ciò che vuoi in una modifica che puoi controllare. Parli con un agente in una missione finché ciò che vuoi non è chiaro, lo salvi come Spec, e un agente la costruisce nella propria copia del tuo codice finché non viene consegnata come pull request.",
  closing: "Quale sarà la tua prossima missione?",
  local: "Codice aperto. Spazio locale. I tuoi abbonamenti agli agenti.",
};
const zh: ProductCopy = {
  eyebrow: "与智能体一起构建软件的工作空间",
  title: "从一个任务开始。",
  accent: "有计划地交付。",
  intro:
    "带上你的想法、代码仓库和常用智能体。Specrails 将对话、规格与开发工作连接起来，直到代码审查。",
  explore: "试用在线演示",
  workflow: "工作流程",
  skip: "跳至内容",
  theme: "切换主题",
  menu: "打开菜单",
  navigation: "主导航",
  learn: "阅读指南",
  workflowTitle: "从想法到实现，路径清晰。",
  workflowBody: "在构建任何东西之前，代理会把你想要的内容写成一份 Intent。当它完整并且你已经接受后，你就把它保存为一份 Spec：从那时起，它就是代理要构建的东西，它的标准只能通过修订来改变。",
  steps: [
    { title: "开始任务", body: "描述目标，并添加项目、文件与浏览器上下文。" },
    { title: "形成规格", body: "接受标准，处理问题，然后选择“保存为 Spec”。" },
    {
      title: "实时或独自构建 Spec",
      body: "实时构建，或在 Rail 上启动并限制时间和费用。",
    },
    { title: "审查并交付", body: "查看证据和独立审查结果。实时模式需要你批准交付。在 Rail 上，代理会自动创建草稿 PR。由你决定何时合并。" },
  ],
  featureTitle: "需要的上下文，期待的控制力。",
  featureIntro: "智能体周边的工具同样重要。在一个空间中理解并指导开发工作。",
  features: [
    {
      title: "一个项目，多个仓库",
      body: "当一个改动跨越仓库边界时（例如一个 API 端点和调用它的客户端），使用同一份 Spec。",
    },
    {
      title: "持续推进的对话",
      body: "执行时补充上下文，编辑或删除待发消息，在提供商支持时指导正在运行的智能体。",
    },
    {
      title: "隔离开发，审慎交付",
      body: "通过 worktree 隔离实现，在任务中检查差异并选择下一步。",
    },
    {
      title: "不止是进度条",
      body: "当代理启动了某个会一直运行的东西（例如你的应用的服务器）时，Specrails 会跟踪它：你可以阅读它的输出、打开应用并停止它。",
    },
    {
      title: "把想法展示给智能体",
      body: "浏览应用、选择区域并标注截图，直接附加到任务。 附件不适用于本地引擎。",
    },
    {
      title: "给专注留出空间",
      body: "用 Split View 并排查看任务，或将任务移至独立 Desktop 窗口，让两个对话都触手可及。",
    },
    {
      title: "\u63A2\u7D22\u5F00\u53D1\u80CC\u540E\u7684\u4EE3\u7801",
      body: "\u6D4F\u89C8\u591A\u4E2A\u4ED3\u5E93\u7684\u6587\u4EF6\u3001\u641C\u7D22\u4EE3\u7801\u3001\u68C0\u67E5\u5386\u53F2\u4E0E\u5DEE\u5F02\uFF0C\u5E76\u751F\u6210\u6587\u4EF6\u6458\u8981\u4EE5\u4E86\u89E3\u5176\u4F5C\u7528\u3002",
    },
    {
      title: "\u8FDE\u63A5\u73B0\u6709\u5DE5\u4F5C\u65B9\u5F0F",
      body: "\u4F7F\u7528\u672C\u5730\u89C4\u683C\u548C\u5DF2\u914D\u7F6E\u7684 GitHub \u6216 Jira \u96C6\u6210\u3002Specrails MCP \u4E3A\u4EFB\u52A1\u667A\u80FD\u4F53\u63D0\u4F9B\u9879\u76EE\u4E0A\u4E0B\u6587\u4E0E\u5DE5\u4F5C\u6D41\u7A0B\u64CD\u4F5C\u5DE5\u5177\u3002",
    },
    { title: "连接 AI 提供商", body: "Specrails 使用你已经拥有的 AI：在你电脑上登录的编码 CLI（Claude Code、Codex、Gemini 或 Kimi），或者你自己运行的模型。你的提供商账户及其账单仍然归你所有。" },
  ],
  chainTitle: "链",
  chainNote: "链是多份已保存的 Spec，按顺序排列，一次性启动。它们在同一个分支上一个接一个地构建，最后形成一个拉取请求，其中每份 Spec 各占一节。",
  companionTitle: "在手机上，让工作持续推进。",
  companionBody:
    "PWA 1.0.1+5 和 Desktop 4.0.0 的命令不同。仅使用两个版本都支持且权限允许的功能。请在 Desktop 上保存 Spec、管理链、恢复工作和合并。重新连接后，先确认是否收到再重发。",
  companionCta: "打开 Companion",
  companionNote:
    "Companion 通过加密直连与你的 Desktop 配对：没有云端工作区，也无需 Companion 账号。工作由 Desktop 执行，它必须保持开启并更新到最新版本。通知仅在本地显示，且需应用处于打开状态。",
  docsTitle: "理解流程，让它适合你。",
  docsBody: "Specrails 把你想要的东西变成一个你可以检查的改动。你在一个任务里和代理交谈，直到想要的内容清晰明确，把它保存为一份 Spec，然后由一个代理在你代码的独立副本中构建它，直到以拉取请求的形式交付。",
  closing: "你的下一个任务是什么？",
  local: "开源。本地工作空间。使用你的智能体订阅。",
};
const ja: ProductCopy = {
  eyebrow: "エージェントとソフトウェアを作るワークスペース",
  title: "ミッションから始める。",
  accent: "計画を持って届ける。",
  intro:
    "アイデア、リポジトリ、お気に入りのエージェントを持ち寄りましょう。Specrails が会話、Spec、実装をレビューまでつなぎます。",
  explore: "デモを試す",
  workflow: "ワークフロー",
  skip: "本文へ移動",
  theme: "テーマを変更",
  menu: "メニューを開く",
  navigation: "メインナビゲーション",
  learn: "ガイドを読む",
  workflowTitle: "アイデアから実装まで、明確な道筋。",
  workflowBody:
    "何かを実装する前に、エージェントはあなたが望むことを Intent として書き出します。Intent がそろい、あなたが受け入れたら、Spec として保存します。そこからは、それがエージェントの実装するものになり、基準は改定によってのみ変わります。",
  steps: [
    {
      title: "ミッションを開始",
      body: "成果を説明し、プロジェクト、ファイル、ブラウザの情報を追加します。",
    },
    {
      title: "Spec にする",
      body: "基準を承認し、質問を解決して「Specとして保存」を選びます。",
    },
    {
      title: "Specをライブで、または単独で実装する",
      body: "ライブで実装するか、時間と費用に上限を設けてレールで起動します。",
    },
    {
      title: "確認して届ける",
      body: "証拠と独立したレビューを確認します。ライブでは納品を承認します。レールではエージェントが自動でドラフト PR を作成します。マージはあなたが決めます。",
    },
  ],
  featureTitle: "必要な情報と、期待する操作性。",
  featureIntro:
    "エージェントを取り巻くツールも重要です。一か所で作業を理解し、方向づけられます。",
  features: [
    {
      title: "一つのプロジェクト、複数のリポジトリ",
      body: "変更がリポジトリの境界をまたぐとき、たとえば API のエンドポイントとそれを使うクライアントのようなときは、Specを 1 つ使います。",
    },
    {
      title: "続けられる会話",
      body: "実行中に情報を追加。待機中のメッセージを編集・削除し、対応エージェントに追加指示を送れます。",
    },
    {
      title: "分離した作業、選べる統合",
      body: "worktree で実装を分離し、ミッションから差分と次の操作を確認します。",
    },
    {
      title: "進捗表示のその先へ",
      body: "エージェントが、アプリのサーバーなど、動き続けるものを起動すると、Specrails がそれを把握します。出力を読み、アプリを開き、止めることができます。",
    },
    {
      title: "意図を視覚で伝える",
      body: "アプリを開き、領域を選択して画像に注釈を付け、ミッションに添付します。 ローカルエンジンでは、添付ファイルは使えません。",
    },
    {
      title: "集中できる作業空間",
      body: "Split View でミッションを並べて比較したり、独立した Desktop ウィンドウで開いたりできます。両方の会話を手元に。",
    },
    {
      title:
        "\u4F5C\u696D\u306E\u88CF\u306B\u3042\u308B\u30B3\u30FC\u30C9\u3092\u63A2\u7D22",
      body: "\u30EA\u30DD\u30B8\u30C8\u30EA\u306E\u30D5\u30A1\u30A4\u30EB\u3092\u53C2\u7167\u3057\u3001\u30B3\u30FC\u30C9\u691C\u7D22\u3001\u5C65\u6B74\u30FB\u5DEE\u5206\u306E\u78BA\u8A8D\u3001\u30D5\u30A1\u30A4\u30EB\u306E\u5F79\u5272\u306E\u8981\u7D04\u304C\u3067\u304D\u307E\u3059\u3002",
    },
    {
      title:
        "\u65E2\u5B58\u306E\u30EF\u30FC\u30AF\u30D5\u30ED\u30FC\u3068\u63A5\u7D9A",
      body: "\u30ED\u30FC\u30AB\u30EB Spec \u3068\u8A2D\u5B9A\u6E08\u307F\u306E GitHub\u30FBJira \u9023\u643A\u3092\u5229\u7528\u3002Specrails MCP \u304C\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u306B\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u60C5\u5831\u3068\u64CD\u4F5C\u30C4\u30FC\u30EB\u3092\u63D0\u4F9B\u3057\u307E\u3059\u3002",
    },
    { title: "AI プロバイダーを接続する", body: "Specrails は、すでにお使いの AI で動きます。コンピューターでサインイン済みのコーディング CLI（Claude Code、Codex、Gemini、Kimi）、または自分で動かすモデルです。プロバイダーのアカウントと請求は、あなたのものです。" },
  ],
  chainTitle: "チェーン",
  chainNote: "チェーンは、保存した複数のSpecを順番に並べ、まとめて起動するものです。1 つのブランチで次々に実装され、最後はSpecごとのセクションを持つ 1 つの pull request になります。",
  companionTitle: "スマートフォンから、仕事を前へ。",
  companionBody:
    "PWA 1.0.1+5 と Desktop 4.0.0 ではコマンドが異なります。両方のバージョンが対応し、権限のある機能だけを使ってください。Spec の保存、チェーンの管理、作業の再開、マージは Desktop で行います。再接続後は受信を確認してから再送してください。",
  companionCta: "Companion を開く",
  companionNote:
    "Companion は暗号化された直接接続であなたの Desktop とペアリングします。クラウドのワークスペースも Companion のアカウントもありません。作業は Desktop が行うため、起動したまま最新版にしておく必要があります。通知はアプリを開いている間のローカル通知です。",
  docsTitle: "流れを理解し、自分のものに。",
  docsBody:
    "Specrails は、あなたが望むことを、確かめられる変更に変えます。ミッション でエージェントと話して望むことをはっきりさせ、それを Spec として保存すると、1 つのエージェントが自分専用のコードのコピーでそれを実装し、pull request として納品するまで進めます。",
  closing: "次のミッションは何ですか？",
  local: "オープンソース。ローカルの作業空間。自分のエージェント契約。",
};
export const PRODUCT_COPY: Record<LanguageId, ProductCopy> = {
  en,
  es,
  fr,
  de,
  pt,
  it,
  zh,
  ja,
};
