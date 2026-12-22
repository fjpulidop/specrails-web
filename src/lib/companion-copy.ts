import type { LanguageId } from "@/lib/i18n";

/** A real Companion screen with what it lets you do. */
export interface CompanionMoment {
  title: string;
  body: string;
  /** Alt text for the screenshot: what the screen shows. */
  alt: string;
}

export interface CompanionCopy {
  /** Hero link to /companion (ProductLanding). */
  hero: string;
  discover: string;
  /** One-line summary shown under the pitch. */
  caption: string;
  /** Heading of the strip of real screens. */
  screensTitle: string;
  /** Small note under the strip: these are real screens with demo data. */
  screensNote: string;
  /** A Spec to merge, a question, a chain, a stopped Spec: the walks of `companion-walks.json`, in this order. */
  moments: [CompanionMoment, CompanionMoment, CompanionMoment, CompanionMoment];
  /** /companion only: board, search, analytics. In this order. */
  moreTitle: string;
  more: [CompanionMoment, CompanionMoment, CompanionMoment];
  tablet: string;
  /** /companion only: how pairing and the connection work. */
  howTitle: string;
  how: { title: string; body: string }[];
  /** Name of the four walks through the app beside them. */
  demoTitle: string;
  /** One line per moment (same order): what there is to do there. */
  tries: [string, string, string, string];
}

export const COMPANION_COPY: Record<LanguageId, CompanionCopy> = {
  en: {
    hero: "Answer, launch and merge from your phone, too.",
    discover: "Discover Companion",
    caption: "Desktop does the work. Your phone makes the calls.",
    screensTitle: "What you do from the phone",
    screensNote: "Real Companion screens, sample data.",
    moments: [
      {
        title: "Merge what is ready",
        body: "The Spec with the proof of each criterion, its review and the pull request. Merge it, or ask for a change, in two taps.",
        alt: "A delivered Spec: its criteria with their proof and the button that merges its pull request.",
      },
      {
        title: "Answer the agent",
        body: "It asks what only you can decide. Answer from the street and it goes on: the Intent takes shape while you walk.",
        alt: "A mission in which the agent asks a question and waits for the answer.",
      },
      {
        title: "Launch a chain",
        body: "Several Specs, one after another, on one branch and to one pull request. Launch it and follow each step.",
        alt: "The rails of a project: a chain of three Specs ready to launch.",
      },
      {
        title: "Get going what stopped",
        body: "See why it stopped, in plain words, and choose: go on alone, go on with you, or drop it. The work so far is kept.",
        alt: "A Spec that stopped, with its reason and what can be done with it.",
      },
    ],
    moreTitle: "The rest of your projects, too",
    more: [
      {
        title: "The board",
        body: "Every Spec of a project with where it stands: saved, building, stopped, delivered.",
        alt: "The board of a project, with its Specs and the state of each one.",
      },
      {
        title: "Search everything",
        body: "Missions and what was said in them, Specs, files and projects, from the menu.",
        alt: "Search results: the missions and Specs that match.",
      },
      {
        title: "Analytics",
        body: "What the project has spent, on which Specs and missions, and how close its limits are.",
        alt: "Analytics of a project, with its spending.",
      },
    ],
    tablet: "On a tablet: the list beside the conversation, two missions side by side, files beside the diff and keyboard shortcuts.",
    howTitle: "How it works",
    how: [
      {
        title: "Pairs with your Desktop",
        body: "Open Settings ▸ Mobile in Desktop, scan its QR code, then let your computer read the code on the phone. One phone can pair several Desktops.",
      },
      {
        title: "Encrypted and direct",
        body: "Phone and Desktop talk over an encrypted direct channel; a short-lived mailbox only swaps connection details. On the same Wi-Fi it just works; away from home, use a private network such as Tailscale.",
      },
      {
        title: "Same rules as Desktop",
        body: "Every action goes through Desktop’s own tools and permission switches. Anything that spends or can’t be undone shows what it will do and what it costs, then waits for your yes.",
      },
      {
        title: "Desktop stays in charge",
        body: "Work runs on your computer, which must stay on, and Companion needs the latest Desktop. Notifications are local, while the app is open. Not paired yet? Try the demo with sample data.",
      },
    ],
    demoTitle: "Try it here",
    tries: [
      "Merge the pull request of Spec #47.",
      "Answer it, and see the Intent appear.",
      "Three Specs, one pull request.",
      "It needs a key only you can create.",
    ],
  },
  es: {
    hero: "Contesta, lanza y fusiona también desde el móvil.",
    discover: "Descubrir Companion",
    caption: "Desktop hace el trabajo. Tú decides desde el móvil.",
    screensTitle: "Lo que haces desde el móvil",
    screensNote: "Pantallas reales de Companion, datos de ejemplo.",
    moments: [
      {
        title: "Fusiona lo que está listo",
        body: "La Spec con la prueba de cada criterio, su revisión y la pull request. Fusiónala, o pide un cambio, en dos toques.",
        alt: "Una Spec entregada: sus criterios con su prueba y el botón que fusiona su pull request.",
      },
      {
        title: "Contesta al agente",
        body: "Pregunta lo que solo tú puedes decidir. Contesta desde la calle y sigue: el Intent toma forma mientras caminas.",
        alt: "Una misión en la que el agente hace una pregunta y espera la respuesta.",
      },
      {
        title: "Lanza una cadena",
        body: "Varias Specs, una detrás de otra, en una rama y hasta una pull request. Lánzala y sigue cada paso.",
        alt: "Los rails de un proyecto: una cadena de tres Specs lista para lanzarse.",
      },
      {
        title: "Retoma lo que se paró",
        body: "Mira por qué se paró, en palabras claras, y elige: seguir sola, seguir contigo o descartarla. El trabajo hecho se conserva.",
        alt: "Una Spec que se paró, con su motivo y lo que se puede hacer con ella.",
      },
    ],
    moreTitle: "Y el resto de tus proyectos",
    more: [
      {
        title: "El tablero",
        body: "Todas las Specs de un proyecto y cómo está cada una: guardada, construyéndose, parada, entregada.",
        alt: "El tablero de un proyecto, con sus Specs y el estado de cada una.",
      },
      {
        title: "Busca en todo",
        body: "Misiones y lo que se dijo en ellas, Specs, archivos y proyectos, desde el menú.",
        alt: "Resultados de búsqueda: las misiones y Specs que coinciden.",
      },
      {
        title: "Analítica",
        body: "Lo que ha gastado el proyecto, en qué Specs y misiones, y lo cerca que están sus límites.",
        alt: "Analítica de un proyecto, con su gasto.",
      },
    ],
    tablet: "En tablet: la lista junto a la conversación, dos misiones lado a lado, archivos junto al diff y atajos de teclado.",
    howTitle: "Cómo funciona",
    how: [
      {
        title: "Se vincula con tu Desktop",
        body: "Abre Ajustes ▸ Móvil en Desktop, escanea su código QR y deja que tu ordenador lea el código del móvil. Un móvil puede vincular varios Desktop.",
      },
      {
        title: "Cifrado y directo",
        body: "Móvil y Desktop hablan por un canal directo cifrado; un buzón de vida corta solo intercambia los datos de conexión. En la misma wifi funciona sin más; fuera de casa, usa una red privada como Tailscale.",
      },
      {
        title: "Las mismas reglas que Desktop",
        body: "Cada acción pasa por las herramientas y los permisos del propio Desktop. Lo que gasta o no se puede deshacer muestra qué hará y cuánto cuesta, y espera tu sí.",
      },
      {
        title: "Desktop sigue al mando",
        body: "El trabajo se ejecuta en tu ordenador, que debe seguir encendido, y Companion necesita la última versión de Desktop. Las notificaciones son locales, mientras la app está abierta. ¿Aún sin vincular? Prueba la demo con datos de ejemplo.",
      },
    ],
    demoTitle: "Pruébalo aquí",
    tries: [
      "Fusiona la pull request de la Spec #47.",
      "Contéstale y verás aparecer el Intent.",
      "Tres Specs, una pull request.",
      "Necesita una clave que solo tú puedes crear.",
    ],
  },
  fr: {
    hero: "Répondez, lancez et fusionnez aussi depuis votre téléphone.",
    discover: "Découvrir Companion",
    caption: "Desktop fait le travail. Vous décidez depuis votre téléphone.",
    screensTitle: "Ce que vous faites depuis le téléphone",
    screensNote: "Écrans réels de Companion, données d’exemple.",
    moments: [
      {
        title: "Fusionner ce qui est prêt",
        body: "La Spec avec la preuve de chaque critère, sa revue et la pull request. Fusionnez-la, ou demandez un changement, en deux gestes.",
        alt: "Une Spec livrée : ses critères avec leur preuve et le bouton qui fusionne sa pull request.",
      },
      {
        title: "Répondre à l’agent",
        body: "Il demande ce que vous seul pouvez décider. Répondez depuis la rue et il continue : l’Intent prend forme pendant que vous marchez.",
        alt: "Une mission où l’agent pose une question et attend la réponse.",
      },
      {
        title: "Lancer une chaîne",
        body: "Plusieurs Specs à la suite, sur une branche et vers une seule pull request. Lancez-la et suivez chaque étape.",
        alt: "Les rails d’un projet : une chaîne de trois Specs prête à être lancée.",
      },
      {
        title: "Relancer ce qui s’est arrêté",
        body: "Voyez pourquoi elle s’est arrêtée, en clair, et choisissez : continuer seule, continuer avec vous ou l’abandonner. Le travail fait est conservé.",
        alt: "Une Spec arrêtée, avec sa raison et ce qu’on peut en faire.",
      },
    ],
    moreTitle: "Et le reste de vos projets",
    more: [
      {
        title: "Le tableau",
        body: "Toutes les Specs d’un projet et leur état : enregistrée, en construction, arrêtée, livrée.",
        alt: "Le tableau d’un projet, avec ses Specs et l’état de chacune.",
      },
      {
        title: "Tout rechercher",
        body: "Les missions et ce qui s’y est dit, les Specs, les fichiers et les projets, depuis le menu.",
        alt: "Résultats de recherche : les missions et Specs correspondantes.",
      },
      {
        title: "Analyses",
        body: "Ce que le projet a dépensé, sur quelles Specs et missions, et la proximité de ses limites.",
        alt: "Analytique d’un projet, avec ses dépenses.",
      },
    ],
    tablet: "Sur tablette : la liste à côté de la conversation, deux missions côte à côte, les fichiers à côté du diff et des raccourcis clavier.",
    howTitle: "Comment ça marche",
    how: [
      {
        title: "Associé à votre Desktop",
        body: "Ouvrez Réglages ▸ Mobile dans Desktop, scannez son QR code, puis laissez votre ordinateur lire le code affiché sur le téléphone. Un téléphone peut s’associer à plusieurs Desktop.",
      },
      {
        title: "Chiffré et direct",
        body: "Téléphone et Desktop échangent par un canal direct chiffré ; une boîte aux lettres éphémère ne transmet que les infos de connexion. Sur le même Wi-Fi, rien à faire ; hors de chez vous, utilisez un réseau privé comme Tailscale.",
      },
      {
        title: "Les mêmes règles que Desktop",
        body: "Chaque action passe par les outils et les autorisations de Desktop. Ce qui coûte ou ne peut pas être annulé montre ce qui va se passer et le coût, puis attend votre accord.",
      },
      {
        title: "Desktop garde la main",
        body: "Le travail s’exécute sur votre ordinateur, qui doit rester allumé, et Companion exige la dernière version de Desktop. Les notifications sont locales, tant que l’app est ouverte. Pas encore associé ? Essayez la démo avec des données d’exemple.",
      },
    ],
    demoTitle: "Essayez ici",
    tries: [
      "Fusionnez la pull request de la Spec #47.",
      "Répondez-lui et voyez apparaître l’Intent.",
      "Trois Specs, une pull request.",
      "Elle a besoin d’une clé que vous seul pouvez créer.",
    ],
  },
  de: {
    hero: "Antworten, starten und mergen – auch vom Handy.",
    discover: "Companion entdecken",
    caption: "Desktop macht die Arbeit. Du entscheidest vom Handy aus.",
    screensTitle: "Was du vom Handy aus erledigst",
    screensNote: "Echte Companion-Bildschirme, Beispieldaten.",
    moments: [
      {
        title: "Mergen, was bereit ist",
        body: "Die Spec mit dem Beleg für jedes Kriterium, dem Review und dem Pull Request. Merge sie oder bitte um eine Änderung, mit zwei Tipps.",
        alt: "Eine gelieferte Spec: ihre Kriterien mit Beleg und der Button, der ihren Pull Request mergt.",
      },
      {
        title: "Dem Agenten antworten",
        body: "Er fragt, was nur du entscheiden kannst. Antworte von unterwegs, und es geht weiter: Der Intent nimmt Form an, während du gehst.",
        alt: "Eine Mission, in der der Agent eine Frage stellt und auf die Antwort wartet.",
      },
      {
        title: "Eine Kette starten",
        body: "Mehrere Specs nacheinander, auf einem Branch und zu einem Pull Request. Starte sie und verfolge jeden Schritt.",
        alt: "Die Rails eines Projekts: eine Kette aus drei Specs, bereit zum Start.",
      },
      {
        title: "Weiterbringen, was gestoppt hat",
        body: "Sieh in klaren Worten, warum sie gestoppt hat, und wähle: allein weiter, mit dir weiter oder verwerfen. Die bisherige Arbeit bleibt.",
        alt: "Eine gestoppte Spec mit ihrem Grund und dem, was man mit ihr tun kann.",
      },
    ],
    moreTitle: "Und der Rest deiner Projekte",
    more: [
      {
        title: "Das Board",
        body: "Alle Specs eines Projekts mit ihrem Stand: gespeichert, im Bau, gestoppt, geliefert.",
        alt: "Das Board eines Projekts mit seinen Specs und dem Stand jeder einzelnen.",
      },
      {
        title: "Alles durchsuchen",
        body: "Missionen und was darin gesagt wurde, Specs, Dateien und Projekte, direkt aus dem Menü.",
        alt: "Suchergebnisse: die passenden Missionen und Specs.",
      },
      {
        title: "Analysen",
        body: "Was das Projekt ausgegeben hat, für welche Specs und Missionen, und wie nah seine Limits sind.",
        alt: "Analysen eines Projekts mit seinen Ausgaben.",
      },
    ],
    tablet: "Auf dem Tablet: Liste neben dem Gespräch, zwei Missionen nebeneinander, Dateien neben dem Diff und Tastenkürzel.",
    howTitle: "So funktioniert es",
    how: [
      {
        title: "Mit deinem Desktop gekoppelt",
        body: "Öffne in Desktop Einstellungen ▸ Mobil, scanne den QR-Code und lass deinen Computer den Code auf dem Handy lesen. Ein Handy kann mehrere Desktops koppeln.",
      },
      {
        title: "Verschlüsselt und direkt",
        body: "Handy und Desktop sprechen über einen verschlüsselten Direktkanal; ein kurzlebiges Postfach tauscht nur Verbindungsdaten aus. Im selben WLAN klappt es sofort; unterwegs über ein privates Netz wie Tailscale.",
      },
      {
        title: "Dieselben Regeln wie Desktop",
        body: "Jede Aktion läuft über die Werkzeuge und Berechtigungen von Desktop. Was Geld kostet oder sich nicht rückgängig machen lässt, zeigt vorher Wirkung und Kosten und wartet auf dein Ja.",
      },
      {
        title: "Desktop behält die Kontrolle",
        body: "Die Arbeit läuft auf deinem Computer, der eingeschaltet bleiben muss, und Companion braucht die neueste Desktop-Version. Benachrichtigungen sind lokal, solange die App offen ist. Noch nicht gekoppelt? Probier die Demo mit Beispieldaten.",
      },
    ],
    demoTitle: "Hier ausprobieren",
    tries: [
      "Merge den Pull Request von Spec #47.",
      "Antworte ihm und sieh, wie der Intent entsteht.",
      "Drei Specs, ein Pull Request.",
      "Sie braucht einen Schlüssel, den nur du anlegen kannst.",
    ],
  },
  pt: {
    hero: "Responda, inicie e faça o merge também pelo celular.",
    discover: "Conhecer o Companion",
    caption: "O Desktop faz o trabalho. Você decide pelo celular.",
    screensTitle: "O que você faz pelo celular",
    screensNote: "Telas reais do Companion, dados de exemplo.",
    moments: [
      {
        title: "Faça o merge do que está pronto",
        body: "A Spec com a prova de cada critério, sua revisão e a pull request. Faça o merge, ou peça uma mudança, em dois toques.",
        alt: "Uma Spec entregue: seus critérios com a prova e o botão que faz o merge da pull request.",
      },
      {
        title: "Responda ao agente",
        body: "Ele pergunta o que só você pode decidir. Responda da rua e ele continua: o Intent toma forma enquanto você caminha.",
        alt: "Uma missão em que o agente faz uma pergunta e espera a resposta.",
      },
      {
        title: "Inicie uma cadeia",
        body: "Várias Specs, uma após a outra, em uma branch e até uma pull request. Inicie e acompanhe cada passo.",
        alt: "Os rails de um projeto: uma cadeia de três Specs pronta para iniciar.",
      },
      {
        title: "Retome o que parou",
        body: "Veja por que parou, em palavras claras, e escolha: seguir sozinha, seguir com você ou descartar. O trabalho feito é mantido.",
        alt: "Uma Spec que parou, com o motivo e o que se pode fazer com ela.",
      },
    ],
    moreTitle: "E o resto dos seus projetos",
    more: [
      {
        title: "O quadro",
        body: "Todas as Specs de um projeto e como cada uma está: salva, em construção, parada, entregue.",
        alt: "O quadro de um projeto, com suas Specs e o estado de cada uma.",
      },
      {
        title: "Busque tudo",
        body: "Missões e o que foi dito nelas, Specs, arquivos e projetos, pelo menu.",
        alt: "Resultados da busca: as missões e Specs que correspondem.",
      },
      {
        title: "Análises",
        body: "Quanto o projeto gastou, em quais Specs e missões, e quão perto estão os limites.",
        alt: "Análises de um projeto, com seu gasto.",
      },
    ],
    tablet: "No tablet: a lista ao lado da conversa, duas missões lado a lado, arquivos ao lado do diff e atalhos de teclado.",
    howTitle: "Como funciona",
    how: [
      {
        title: "Pareado com o seu Desktop",
        body: "Abra Configurações ▸ Mobile no Desktop, escaneie o QR code e deixe o computador ler o código mostrado no celular. Um celular pode parear vários Desktops.",
      },
      {
        title: "Criptografado e direto",
        body: "Celular e Desktop conversam por um canal direto criptografado; uma caixa postal temporária só troca os dados de conexão. Na mesma Wi-Fi funciona na hora; fora de casa, use uma rede privada como o Tailscale.",
      },
      {
        title: "As mesmas regras do Desktop",
        body: "Cada ação passa pelas ferramentas e permissões do próprio Desktop. O que gasta ou não pode ser desfeito mostra o que vai fazer e quanto custa, e espera o seu sim.",
      },
      {
        title: "O Desktop continua no comando",
        body: "O trabalho roda no seu computador, que precisa ficar ligado, e o Companion exige a versão mais recente do Desktop. As notificações são locais, enquanto o app está aberto. Ainda não pareou? Experimente a demonstração com dados de exemplo.",
      },
    ],
    demoTitle: "Experimente aqui",
    tries: [
      "Faça o merge da pull request da Spec #47.",
      "Responda e veja o Intent aparecer.",
      "Três Specs, uma pull request.",
      "Ela precisa de uma chave que só você pode criar.",
    ],
  },
  it: {
    hero: "Rispondi, avvia e fai il merge anche dal telefono.",
    discover: "Scopri Companion",
    caption: "Desktop fa il lavoro. Tu decidi dal telefono.",
    screensTitle: "Cosa fai dal telefono",
    screensNote: "Schermate reali di Companion, dati di esempio.",
    moments: [
      {
        title: "Fai il merge di ciò che è pronto",
        body: "La Spec con la prova di ogni criterio, la revisione e la pull request. Fai il merge, o chiedi una modifica, in due tocchi.",
        alt: "Una Spec consegnata: i criteri con la loro prova e il pulsante che fa il merge della pull request.",
      },
      {
        title: "Rispondi all’agente",
        body: "Chiede ciò che solo tu puoi decidere. Rispondi per strada e va avanti: l’Intent prende forma mentre cammini.",
        alt: "Una missione in cui l’agente fa una domanda e aspetta la risposta.",
      },
      {
        title: "Avvia una catena",
        body: "Più Spec, una dopo l’altra, su un branch e fino a una pull request. Avviala e segui ogni passo.",
        alt: "I rail di un progetto: una catena di tre Spec pronta a partire.",
      },
      {
        title: "Fai ripartire ciò che si è fermato",
        body: "Vedi perché si è fermata, in parole chiare, e scegli: continuare da sola, con te, o scartarla. Il lavoro fatto resta.",
        alt: "Una Spec che si è fermata, con il motivo e ciò che se ne può fare.",
      },
    ],
    moreTitle: "E il resto dei tuoi progetti",
    more: [
      {
        title: "La bacheca",
        body: "Tutte le Spec di un progetto e a che punto sono: salvata, in costruzione, ferma, consegnata.",
        alt: "La bacheca di un progetto, con le Spec e lo stato di ciascuna.",
      },
      {
        title: "Cerca ovunque",
        body: "Le missioni e ciò che vi è stato detto, Spec, file e progetti, dal menu.",
        alt: "Risultati della ricerca: le missioni e le Spec corrispondenti.",
      },
      {
        title: "Analisi",
        body: "Quanto ha speso il progetto, in quali Spec e missioni, e quanto sono vicini i limiti.",
        alt: "Analisi di un progetto, con la sua spesa.",
      },
    ],
    tablet: "Su tablet: l’elenco accanto alla conversazione, due missioni affiancate, i file accanto al diff e scorciatoie da tastiera.",
    howTitle: "Come funziona",
    how: [
      {
        title: "Abbinato al tuo Desktop",
        body: "Apri Impostazioni ▸ Mobile in Desktop, inquadra il suo codice QR e lascia che il computer legga il codice sul telefono. Un telefono può abbinare più Desktop.",
      },
      {
        title: "Cifrato e diretto",
        body: "Telefono e Desktop parlano su un canale diretto cifrato; una casella temporanea scambia solo i dati di connessione. Sulla stessa Wi-Fi funziona subito; fuori casa, usa una rete privata come Tailscale.",
      },
      {
        title: "Le stesse regole di Desktop",
        body: "Ogni azione passa dagli strumenti e dai permessi di Desktop. Ciò che spende o non si può annullare mostra cosa farà e quanto costa, poi aspetta il tuo sì.",
      },
      {
        title: "Desktop resta al comando",
        body: "Il lavoro gira sul tuo computer, che deve restare acceso, e Companion richiede l’ultima versione di Desktop. Le notifiche sono locali, mentre l’app è aperta. Non ancora abbinato? Prova la demo con dati di esempio.",
      },
    ],
    demoTitle: "Provalo qui",
    tries: [
      "Fai il merge della pull request della Spec #47.",
      "Rispondigli e guarda comparire l’Intent.",
      "Tre Spec, una pull request.",
      "Le serve una chiave che solo tu puoi creare.",
    ],
  },
  zh: {
    hero: "在手机上也能回复、启动与合并。",
    discover: "了解 Companion",
    caption: "工作由 Desktop 完成，决定由你在手机上做出。",
    screensTitle: "在手机上可以做什么",
    screensNote: "Companion 真实界面，示例数据。",
    moments: [
      {
        title: "合并已就绪的工作",
        body: "Spec 附带每条标准的证明、评审和拉取请求。点两下即可合并，或要求修改。",
        alt: "已交付的 Spec：各条标准及其证明，以及合并拉取请求的按钮。",
      },
      {
        title: "回复代理",
        body: "只有你能决定的事，它会来问。走在路上回一句，它就继续，Intent 随之成形。",
        alt: "任务中，代理提出问题并等待回答。",
      },
      {
        title: "启动一条链",
        body: "多个 Spec 在同一分支上依次进行，最终汇成一个拉取请求。启动后可跟踪每一步。",
        alt: "项目的 Rail：一条由三个 Spec 组成、准备启动的链。",
      },
      {
        title: "让停下来的继续",
        body: "用直白的话了解它为何停下，再选择：让它独自继续、与你一起继续，或放弃。已完成的工作会保留。",
        alt: "一个停下来的 Spec，附有原因和可选操作。",
      },
    ],
    moreTitle: "项目的其他部分也在手边",
    more: [
      {
        title: "看板",
        body: "项目中的每个 Spec 及其状态：已保存、构建中、已停止、已交付。",
        alt: "项目看板，显示各个 Spec 及其状态。",
      },
      {
        title: "全局搜索",
        body: "从菜单中搜索任务及其对话内容、Spec、文件和项目。",
        alt: "搜索结果：匹配的任务和 Spec。",
      },
      {
        title: "分析",
        body: "项目花了多少、花在哪些 Spec 和任务上，以及离限额还有多远。",
        alt: "项目分析与花费。",
      },
    ],
    tablet: "在平板上：列表与对话并排、两个任务并排、文件与差异并排，并支持键盘快捷键。",
    howTitle: "工作原理",
    how: [
      {
        title: "与你的 Desktop 配对",
        body: "在 Desktop 中打开 设置 ▸ 移动设备，扫描其二维码，再让电脑读取手机上显示的码。一部手机可以配对多台 Desktop。",
      },
      {
        title: "加密直连",
        body: "手机与 Desktop 通过加密直连通道通信；短时有效的信箱只交换连接信息。在同一 Wi-Fi 下即可使用；外出时，可使用 Tailscale 等私有网络。",
      },
      {
        title: "与 Desktop 相同的规则",
        body: "每个操作都经过 Desktop 自己的工具和权限开关。凡是会产生费用或无法撤销的操作，都会先说明将做什么、花费多少，并等待你确认。",
      },
      {
        title: "Desktop 始终是主导",
        body: "工作在你的电脑上运行，电脑需保持开启，Companion 需要最新版 Desktop。通知仅在本地显示，且需应用处于打开状态。还没配对？先用示例数据试试演示模式。",
      },
    ],
    demoTitle: "在这里试试",
    tries: [
      "合并 Spec #47 的拉取请求。",
      "回复它，看 Intent 出现。",
      "三个 Spec，一个拉取请求。",
      "它需要一个只有你能创建的密钥。",
    ],
  },
  ja: {
    hero: "返答も起動もマージも、スマートフォンから。",
    discover: "Companion を知る",
    caption: "作業は Desktop が。判断はスマートフォンから。",
    screensTitle: "スマートフォンでできること",
    screensNote: "実際の Companion 画面、サンプルデータ。",
    moments: [
      {
        title: "準備ができたものをマージする",
        body: "基準ごとの証明、レビュー、プルリクエストがそろった Spec。マージも修正の依頼も、2タップで。",
        alt: "納品済みの Spec。証明付きの基準と、プルリクエストをマージするボタン。",
      },
      {
        title: "エージェントに答える",
        body: "あなたにしか決められないことを尋ねてきます。外出先で答えれば作業は続き、歩いている間に Intent が形になります。",
        alt: "エージェントが質問し、答えを待っているミッション。",
      },
      {
        title: "チェーンを起動する",
        body: "複数の Spec を順番に、1つのブランチで、1つのプルリクエストへ。起動して、各ステップを追えます。",
        alt: "プロジェクトのレール。3つの Spec からなる、起動できるチェーン。",
      },
      {
        title: "止まったものを再開する",
        body: "止まった理由を平易な言葉で確認し、単独で続ける、一緒に続ける、破棄するから選べます。それまでの作業は残ります。",
        alt: "止まった Spec と、その理由、できる操作。",
      },
    ],
    moreTitle: "プロジェクトのほかの部分も",
    more: [
      {
        title: "ボード",
        body: "プロジェクトのすべての Spec と、その状態。保存済み、構築中、停止、納品済み。",
        alt: "プロジェクトのボード。Spec とそれぞれの状態。",
      },
      {
        title: "すべてを検索",
        body: "ミッションとその会話、Spec、ファイル、プロジェクトをメニューから。",
        alt: "検索結果。一致したミッションと Spec。",
      },
      {
        title: "分析",
        body: "プロジェクトの支出、どの Spec やミッションに使ったか、上限までの近さ。",
        alt: "プロジェクトの分析と支出。",
      },
    ],
    tablet: "タブレットでは、リストと会話の横並び、2つのミッションの同時表示、ファイルと diff の横並び、キーボードショートカットに対応。",
    howTitle: "しくみ",
    how: [
      {
        title: "あなたの Desktop とペアリング",
        body: "Desktop の 設定 ▸ モバイル を開いて QR コードを読み取り、スマートフォンに表示されたコードをコンピューターに読ませます。1台のスマートフォンで複数の Desktop とペアリングできます。",
      },
      {
        title: "暗号化された直接接続",
        body: "スマートフォンと Desktop は暗号化された直接チャネルで通信し、短時間だけ使うメールボックスは接続情報の交換にのみ使われます。同じ Wi-Fi ならそのまま使え、外出先では Tailscale などのプライベートネットワークを使います。",
      },
      {
        title: "Desktop と同じルール",
        body: "すべての操作は Desktop 自身のツールと権限スイッチを通ります。費用がかかる操作や取り消せない操作は、内容とコストを示してから承認を待ちます。",
      },
      {
        title: "主役は Desktop",
        body: "作業はあなたのコンピューターで実行されるため、起動したままにしておく必要があり、Companion には最新の Desktop が必要です。通知はアプリを開いている間のローカル通知です。まだペアリングしていなければ、サンプルデータのデモで試せます。",
      },
    ],
    demoTitle: "ここで試す",
    tries: [
      "Spec #47 のプルリクエストをマージ。",
      "答えると、Intent が現れます。",
      "3つの Spec、1つのプルリクエスト。",
      "あなたにしか作れないキーが必要です。",
    ],
  },
};
