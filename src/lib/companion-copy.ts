import type { LanguageId } from "@/lib/i18n";

/** A real Companion screen with what it lets you do. */
export interface CompanionMoment {
  title: string;
  body: string;
  /** Alt text for the screenshot: what the screen shows. */
  alt: string;
}

/** One of the two ways of using Companion. */
export interface CompanionWay {
  title: string;
  /** Under the pitch, beside its name. */
  short: string;
  body: string;
  rows: [string, string, string, string];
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
  /** /companion only: the two ways of using it, side by side. */
  waysTitle: string;
  waysBody: string;
  /** What each way answers. In the order of `CompanionWay.rows`. */
  waysRows: [string, string, string, string];
  /** Paired with a Desktop, and through Specrails Cloud. In this order. */
  ways: [CompanionWay, CompanionWay];
  /** The app can be looked at without a computer. */
  appDemo: string;
  /** Opens Companion at the address where one signs in. */
  signIn: string;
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
        body: "It asks what only you can decide. Answer from wherever you are, read its Intent on one card and say yes once.",
        alt: "A mission in which the agent asks a question and waits for the answer.",
      },
      {
        title: "Launch a chain",
        body: "Several Specs, one after another, on one branch and in one pull request. Launch it and follow each step.",
        alt: "The rails of a project: a chain of three Specs ready to launch.",
      },
      {
        title: "Pick up what stopped",
        body: "See why it stopped, in plain words, and choose: let it go on alone, go on with it yourself, or drop it. The work so far is kept.",
        alt: "A Spec that stopped, with its reason and what can be done with it.",
      },
    ],
    moreTitle: "The rest of your projects, too",
    more: [
      {
        title: "The board",
        body: "Every Spec of a project and where it stands: saved, building, stopped, delivered.",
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
    waysTitle: "Two ways to use it",
    waysBody: "It is the same app, and the work always runs on your computers. Use one way, or both at once.",
    waysRows: ["To begin", "Where it works", "What you can do", "Notices"],
    ways: [
      {
        title: "Paired with your Desktop",
        short: "An encrypted direct connection, with no account. Your computer has to be on, with the latest Desktop. Notices arrive while the app is open.",
        body: "Phone and computer talk straight to each other over an encrypted channel, with no account. A short-lived mailbox only swaps connection details.",
        rows: [
          "Open Settings ▸ Mobile in Desktop, scan its QR code, then let your computer read the code on the phone. One phone can pair with several Desktops.",
          "On the same Wi-Fi or, away from home, over a private network such as Tailscale. The computer has to be on, with the latest Desktop.",
          "Everything Desktop allows it, merging included. When you launch a Spec on a rail you see its limit of time and money. What can’t be undone shows what it will do, then waits for your yes.",
          "While the app is open.",
        ],
      },
      {
        title: "Through Specrails Cloud",
        short: "You sign in, and you read, answer and launch from anywhere. Notices arrive with the app closed too. For the rest, such as merging, pair the phone.",
        body: "You sign in, and your projects reach the phone encrypted by your computers. The server in between cannot read them.",
        rows: [
          "Sign in with GitHub and let the phone in from one of your computers, if both show the same letters.",
          "Anywhere. You read your projects even with every computer off, and what you ask of one that is off waits for it for up to an hour.",
          "Launch a Spec or a chain, stop a Spec or have it delivered, and answer the agent of a mission, on the computers you allow. For the rest, such as starting a mission, saying yes to an Intent or merging, use the computer or pair the phone.",
          "With the app closed too. On an iPhone, once it is on the Home Screen.",
        ],
      },
    ],
    appDemo: "Just looking? The app has a demo with sample data.",
    signIn: "Sign in to Specrails Cloud",
    demoTitle: "Try it here",
    tries: [
      "Merge the pull request of Spec #47.",
      "Answer it, and say yes to its Intent.",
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
        body: "Pregunta lo que solo tú puedes decidir. Contesta desde la calle, lee su Intent en una sola tarjeta y di que sí una vez.",
        alt: "Una misión en la que el agente hace una pregunta y espera la respuesta.",
      },
      {
        title: "Lanza una cadena",
        body: "Varias Specs, una detrás de otra, en una misma rama y en una sola pull request. Lánzala y sigue cada paso.",
        alt: "Los rails de un proyecto: una cadena de tres Specs lista para lanzarse.",
      },
      {
        title: "Retoma lo que se paró",
        body: "Mira por qué se paró, en palabras claras, y elige: que siga sola, que siga contigo o descartarla. El trabajo hecho se conserva.",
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
        title: "Analíticas",
        body: "Lo que ha gastado el proyecto, en qué Specs y misiones, y lo cerca que están sus límites.",
        alt: "Analíticas de un proyecto, con su gasto.",
      },
    ],
    tablet: "En tablet: la lista junto a la conversación, dos misiones lado a lado, archivos junto al diff y atajos de teclado.",
    waysTitle: "Dos formas de usarla",
    waysBody: "Es la misma app, y el trabajo se hace siempre en tus ordenadores. Usa una, la otra o las dos a la vez.",
    waysRows: ["Para empezar", "Dónde funciona", "Qué puedes hacer", "Avisos"],
    ways: [
      {
        title: "Emparejada con tu Desktop",
        short: "Una conexión directa y cifrada, sin cuenta. Tu ordenador tiene que estar encendido, con la última versión de Desktop. Los avisos llegan mientras la app está abierta.",
        body: "Móvil y ordenador hablan directamente por un canal cifrado, sin cuenta. Un buzón temporal solo intercambia los datos de conexión.",
        rows: [
          "Abre Ajustes ▸ Móvil en Desktop, escanea su código QR y deja que tu ordenador lea el código del móvil. Un móvil puede emparejarse con varios Desktop.",
          "En la misma wifi o, fuera de casa, por una red privada como Tailscale. El ordenador tiene que estar encendido, con la última versión de Desktop.",
          "Todo lo que Desktop le permita, fusionar incluido. Al lanzar una Spec en un rail ves su límite de tiempo y de dinero. Lo que no se puede deshacer muestra qué hará y espera tu sí.",
          "Mientras la app está abierta.",
        ],
      },
      {
        title: "A través de Specrails Cloud",
        short: "Entras con tu cuenta y lees, contestas y lanzas desde cualquier sitio. Los avisos llegan también con la app cerrada. Para lo demás, como fusionar, empareja el móvil.",
        body: "Entras con tu cuenta y tus proyectos llegan al móvil cifrados por tus ordenadores. El servidor que hay en medio no puede leerlos.",
        rows: [
          "Entra con GitHub y deja entrar al móvil desde uno de tus ordenadores, si los dos enseñan las mismas letras.",
          "En cualquier sitio. Lees tus proyectos aunque todos los ordenadores estén apagados, y lo que le pides a uno apagado lo espera hasta una hora.",
          "Lanzar una Spec o una cadena, parar una Spec o mandar que se entregue, y contestar al agente de una misión, en los ordenadores que tú permitas. Para lo demás, como iniciar una misión, decir que sí a un Intent o fusionar, usa el ordenador o empareja el móvil.",
          "También con la app cerrada. En un iPhone, cuando está en la pantalla de inicio.",
        ],
      },
    ],
    appDemo: "¿Solo quieres mirar? La app trae una demo con datos de ejemplo.",
    signIn: "Entrar en Specrails Cloud",
    demoTitle: "Pruébalo aquí",
    tries: [
      "Fusiona la pull request de la Spec #47.",
      "Contéstale y di que sí a su Intent.",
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
        body: "Il demande ce que vous seul pouvez décider. Répondez depuis la rue, lisez son Intent sur une seule carte et dites oui une fois.",
        alt: "Une mission où l’agent pose une question et attend la réponse.",
      },
      {
        title: "Lancer une chaîne",
        body: "Plusieurs Specs à la suite, sur une même branche et dans une seule pull request. Lancez-la et suivez chaque étape.",
        alt: "Les rails d’un projet : une chaîne de trois Specs prête à être lancée.",
      },
      {
        title: "Relancer ce qui s’est arrêté",
        body: "Voyez pourquoi la Spec s’est arrêtée, en clair, et choisissez : la laisser continuer seule, la reprendre en direct ou l’abandonner. Le travail fait est conservé.",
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
        title: "Statistiques",
        body: "Ce que le projet a dépensé, pour quelles Specs et missions, et s’il approche de ses limites.",
        alt: "Statistiques d’un projet, avec ses dépenses.",
      },
    ],
    tablet: "Sur tablette : la liste à côté de la conversation, deux missions côte à côte, les fichiers à côté du diff et des raccourcis clavier.",
    waysTitle: "Deux façons de l’utiliser",
    waysBody: "C’est la même app, et le travail se fait toujours sur vos ordinateurs. Utilisez l’une, l’autre ou les deux à la fois.",
    waysRows: ["Pour commencer", "Où ça marche", "Ce que vous pouvez faire", "Notifications"],
    ways: [
      {
        title: "Appairée avec votre Desktop",
        short: "Une connexion directe chiffrée, sans compte. Votre ordinateur doit être allumé, avec la dernière version de Desktop. Les notifications arrivent tant que l’app est ouverte.",
        body: "Téléphone et ordinateur échangent directement par un canal chiffré, sans compte. Une boîte aux lettres éphémère ne transmet que les infos de connexion.",
        rows: [
          "Ouvrez Paramètres ▸ Mobile dans Desktop, scannez son QR code, puis laissez votre ordinateur lire le code affiché sur le téléphone. Un téléphone peut être appairé avec plusieurs Desktop.",
          "Sur le même Wi-Fi ou, hors de chez vous, par un réseau privé comme Tailscale. L’ordinateur doit être allumé, avec la dernière version de Desktop.",
          "Tout ce que Desktop lui permet, y compris fusionner. En lançant une Spec sur un rail, vous voyez sa limite de temps et d’argent. Ce qui ne peut pas être annulé montre ce qui va se passer, puis attend votre accord.",
          "Tant que l’app est ouverte.",
        ],
      },
      {
        title: "Par Specrails Cloud",
        short: "Vous vous connectez, et vous lisez, répondez et lancez de partout. Les notifications arrivent aussi quand l’app est fermée. Pour le reste, comme fusionner, appairez le téléphone.",
        body: "Vous vous connectez, et vos projets arrivent sur le téléphone, chiffrés par vos ordinateurs. Le serveur entre les deux ne peut pas les lire.",
        rows: [
          "Connectez-vous avec GitHub et laissez entrer le téléphone depuis l’un de vos ordinateurs, si les deux affichent les mêmes lettres.",
          "Partout. Vous lisez vos projets même quand tous vos ordinateurs sont éteints, et ce que vous demandez à un ordinateur éteint l’attend pendant une heure au plus.",
          "Lancer une Spec ou une chaîne, arrêter une Spec ou la faire livrer, et répondre à l’agent d’une mission, sur les ordinateurs que vous autorisez. Pour le reste, comme lancer une mission, dire oui à un Intent ou fusionner, utilisez l’ordinateur ou appairez le téléphone.",
          "Même quand l’app est fermée. Sur un iPhone, une fois qu’elle est sur l’écran d’accueil.",
        ],
      },
    ],
    appDemo: "Juste pour voir ? L’app propose une démo avec des données d’exemple.",
    signIn: "Se connecter à Specrails Cloud",
    demoTitle: "Essayez ici",
    tries: [
      "Fusionnez la pull request de la Spec #47.",
      "Répondez-lui et dites oui à son Intent.",
      "Trois Specs, une pull request.",
      "La Spec a besoin d’une clé que vous seul pouvez créer.",
    ],
  },
  de: {
    hero: "Antworten, starten und mergen – auch vom Telefon.",
    discover: "Companion entdecken",
    caption: "Desktop macht die Arbeit. Du entscheidest vom Telefon aus.",
    screensTitle: "Was du vom Telefon aus erledigst",
    screensNote: "Echte Companion-Bildschirme, Beispieldaten.",
    moments: [
      {
        title: "Mergen, was bereit ist",
        body: "Die Spec mit dem Nachweis für jedes Kriterium, dem Review und dem Pull Request. Merge sie oder bitte um eine Änderung, mit zwei Tipps.",
        alt: "Eine gelieferte Spec: ihre Kriterien mit Nachweis und der Button, der ihren Pull Request mergt.",
      },
      {
        title: "Dem Agenten antworten",
        body: "Er fragt, was nur du entscheiden kannst. Antworte von unterwegs, lies seinen Intent auf einer Karte und sag einmal Ja.",
        alt: "Eine Mission, in der der Agent eine Frage stellt und auf die Antwort wartet.",
      },
      {
        title: "Eine Kette starten",
        body: "Mehrere Specs nacheinander, auf einem Branch und mit einem Pull Request. Starte sie und verfolge jeden Schritt.",
        alt: "Die Rails eines Projekts: eine Kette aus drei Specs, bereit zum Start.",
      },
      {
        title: "Weiterbringen, was gestoppt hat",
        body: "Sieh in klaren Worten, warum die Spec gestoppt hat, und wähle: allein weiter, mit dir weiter oder verwerfen. Die bisherige Arbeit bleibt.",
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
    waysTitle: "Zwei Wege, Companion zu nutzen",
    waysBody: "Es ist dieselbe App, und gearbeitet wird immer auf deinen Computern. Nimm den einen Weg, den anderen oder beide zugleich.",
    waysRows: ["So fängst du an", "Wo es funktioniert", "Was du tun kannst", "Benachrichtigungen"],
    ways: [
      {
        title: "Mit deinem Desktop gekoppelt",
        short: "Eine verschlüsselte Direktverbindung, ohne Konto. Dein Computer muss eingeschaltet sein und die neueste Desktop-Version haben. Benachrichtigungen kommen, solange die App offen ist.",
        body: "Telefon und Computer sprechen direkt miteinander, über einen verschlüsselten Kanal und ohne Konto. Ein kurzlebiges Postfach tauscht nur Verbindungsdaten aus.",
        rows: [
          "Öffne in Desktop Einstellungen ▸ Mobil, scanne den QR-Code und lass deinen Computer den Code auf dem Telefon lesen. Ein Telefon lässt sich mit mehreren Desktops koppeln.",
          "Im selben WLAN oder, unterwegs, über ein privates Netz wie Tailscale. Der Computer muss eingeschaltet sein und die neueste Desktop-Version haben.",
          "Alles, was Desktop dem Telefon erlaubt, auch Mergen. Startest du eine Spec auf einem Rail, siehst du ihr Limit für Zeit und Geld. Was sich nicht rückgängig machen lässt, zeigt vorher, was passiert, und wartet auf dein Ja.",
          "Solange die App offen ist.",
        ],
      },
      {
        title: "Über Specrails Cloud",
        short: "Du meldest dich an und liest, antwortest und startest von überall. Benachrichtigungen kommen auch bei geschlossener App. Für alles andere, etwa zum Mergen, kopple das Telefon.",
        body: "Du meldest dich an, und deine Projekte kommen von deinen Computern verschlüsselt aufs Telefon. Der Server dazwischen kann sie nicht lesen.",
        rows: [
          "Melde dich mit GitHub an und lass das Telefon an einem deiner Computer herein, wenn beide dieselben Buchstaben zeigen.",
          "Überall. Du liest deine Projekte, auch wenn alle Computer aus sind, und ein Auftrag an einen, der aus ist, wartet bis zu einer Stunde auf ihn.",
          "Eine Spec oder Kette starten, eine Spec stoppen oder liefern lassen und dem Agenten einer Mission antworten, auf den Computern, denen du es erlaubst. Für alles andere, etwa um eine Mission zu starten, Ja zu einem Intent zu sagen oder zu mergen, nimm den Computer oder kopple das Telefon.",
          "Auch bei geschlossener App. Auf einem iPhone, sobald sie auf dem Home-Bildschirm ist.",
        ],
      },
    ],
    appDemo: "Nur mal schauen? Die App hat eine Demo mit Beispieldaten.",
    signIn: "Bei Specrails Cloud anmelden",
    demoTitle: "Hier ausprobieren",
    tries: [
      "Merge den Pull Request von Spec #47.",
      "Antworte ihm und sag Ja zu seinem Intent.",
      "Drei Specs, ein Pull Request.",
      "Die Spec braucht einen Schlüssel, den nur du anlegen kannst.",
    ],
  },
  pt: {
    hero: "Responda, lance e integre também pelo celular.",
    discover: "Conhecer o Companion",
    caption: "O Desktop faz o trabalho. Você decide pelo celular.",
    screensTitle: "O que você faz pelo celular",
    screensNote: "Telas reais do Companion, dados de exemplo.",
    moments: [
      {
        title: "Integre o que está pronto",
        body: "A Spec com a prova de cada critério, sua revisão e a pull request. Integre-a, ou peça uma mudança, em dois toques.",
        alt: "Uma Spec entregue: seus critérios com a prova e o botão que integra a pull request.",
      },
      {
        title: "Responda ao agente",
        body: "Ele pergunta o que só você pode decidir. Responda da rua, leia o Intent em um só cartão e diga sim uma vez.",
        alt: "Uma missão em que o agente faz uma pergunta e espera a resposta.",
      },
      {
        title: "Lance uma cadeia",
        body: "Várias Specs, uma após a outra, em uma só branch e com uma única pull request. Lance-a e acompanhe cada passo.",
        alt: "Os rails de um projeto: uma cadeia de três Specs pronta para ser lançada.",
      },
      {
        title: "Retome o que parou",
        body: "Veja por que a Spec parou, em palavras claras, e escolha: seguir sozinha, seguir com você ou descartar. O trabalho feito é mantido.",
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
        title: "Estatísticas",
        body: "Quanto o projeto gastou, em quais Specs e missões, e quão perto estão os limites.",
        alt: "Estatísticas de um projeto, com seu gasto.",
      },
    ],
    tablet: "No tablet: a lista ao lado da conversa, duas missões lado a lado, arquivos ao lado do diff e atalhos de teclado.",
    waysTitle: "Duas formas de usar",
    waysBody: "É o mesmo app, e o trabalho sempre roda nos seus computadores. Use uma, a outra ou as duas ao mesmo tempo.",
    waysRows: ["Para começar", "Onde funciona", "O que você pode fazer", "Notificações"],
    ways: [
      {
        title: "Emparelhado com o seu Desktop",
        short: "Uma conexão direta e criptografada, sem conta. Seu computador precisa estar ligado, com a versão mais recente do Desktop. As notificações chegam enquanto o app está aberto.",
        body: "Celular e computador conversam direto por um canal criptografado, sem conta. Uma caixa de correio temporária só troca os dados de conexão.",
        rows: [
          "Abra Definições ▸ Móvel no Desktop, escaneie o QR code e deixe o computador ler o código mostrado no celular. Um celular pode ser emparelhado com vários Desktops.",
          "Na mesma rede Wi-Fi ou, fora de casa, por uma rede privada como o Tailscale. O computador precisa estar ligado, com a versão mais recente do Desktop.",
          "Tudo o que o Desktop permitir, inclusive integrar uma pull request. Ao lançar uma Spec em um rail, você vê o limite de tempo e de dinheiro dela. O que não pode ser desfeito mostra o que vai fazer e espera o seu sim.",
          "Enquanto o app está aberto.",
        ],
      },
      {
        title: "Pelo Specrails Cloud",
        short: "Você entra com sua conta e lê, responde e lança de qualquer lugar. As notificações chegam também com o app fechado. Para o resto, como integrar uma pull request, emparelhe o celular.",
        body: "Você entra com sua conta, e seus projetos chegam ao celular criptografados pelos seus computadores. O servidor no meio não consegue lê-los.",
        rows: [
          "Entre com o GitHub e deixe o celular entrar a partir de um dos seus computadores, se os dois mostrarem as mesmas letras.",
          "Em qualquer lugar. Você lê seus projetos mesmo com todos os computadores desligados, e o que você pede a um computador desligado espera por ele por até uma hora.",
          "Lançar uma Spec ou uma cadeia, parar uma Spec ou mandar entregá-la e responder ao agente de uma missão, nos computadores que você permitir. Para o resto, como iniciar uma missão, dizer sim a um Intent ou integrar uma pull request, use o computador ou emparelhe o celular.",
          "Também com o app fechado. No iPhone, quando o app está na Tela de Início.",
        ],
      },
    ],
    appDemo: "Só quer dar uma olhada? O app tem uma demonstração com dados de exemplo.",
    signIn: "Entrar no Specrails Cloud",
    demoTitle: "Experimente aqui",
    tries: [
      "Integre a pull request da Spec #47.",
      "Responda e diga sim ao Intent.",
      "Três Specs, uma pull request.",
      "A Spec precisa de uma chave que só você pode criar.",
    ],
  },
  it: {
    hero: "Rispondi, lancia e unisci anche dal telefono.",
    discover: "Scopri Companion",
    caption: "Desktop fa il lavoro. Tu decidi dal telefono.",
    screensTitle: "Cosa fai dal telefono",
    screensNote: "Schermate reali di Companion, dati di esempio.",
    moments: [
      {
        title: "Unisci ciò che è pronto",
        body: "La Spec con la prova di ogni criterio, la revisione e la pull request. Uniscila, o chiedi una modifica, in due tocchi.",
        alt: "Una Spec consegnata: i criteri con la loro prova e il pulsante che unisce la pull request.",
      },
      {
        title: "Rispondi all’agente",
        body: "Chiede ciò che solo tu puoi decidere. Rispondi per strada, leggi il suo Intent su una sola scheda e di’ sì una volta.",
        alt: "Una missione in cui l’agente fa una domanda e aspetta la risposta.",
      },
      {
        title: "Lancia una catena",
        body: "Più Spec, una dopo l’altra, su un solo branch e in una sola pull request. Lanciala e segui ogni passo.",
        alt: "I rail di un progetto: una catena di tre Spec pronta a partire.",
      },
      {
        title: "Fai ripartire ciò che si è fermato",
        body: "Vedi perché la Spec si è fermata, in parole chiare, e scegli: lasciarla continuare da sola, riprenderla dal vivo o scartarla. Il lavoro fatto resta.",
        alt: "Una Spec che si è fermata, con il motivo e ciò che se ne può fare.",
      },
    ],
    moreTitle: "E il resto dei tuoi progetti",
    more: [
      {
        title: "La Board",
        body: "Tutte le Spec di un progetto e a che punto sono: salvata, in costruzione, ferma, consegnata.",
        alt: "La Board di un progetto, con le Spec e lo stato di ciascuna.",
      },
      {
        title: "Cerca ovunque",
        body: "Le missioni e ciò che si è detto, Spec, file e progetti, dal menu.",
        alt: "Risultati della ricerca: le missioni e le Spec corrispondenti.",
      },
      {
        title: "Statistiche",
        body: "Quanto ha speso il progetto, in quali Spec e missioni, e quanto sono vicini i limiti.",
        alt: "Statistiche di un progetto, con la sua spesa.",
      },
    ],
    tablet: "Su tablet: l’elenco accanto alla conversazione, due missioni affiancate, i file accanto al diff e scorciatoie da tastiera.",
    waysTitle: "Due modi di usarla",
    waysBody: "È la stessa app, e il lavoro gira sempre sui tuoi computer. Usa un modo, l’altro o tutti e due insieme.",
    waysRows: ["Per iniziare", "Dove funziona", "Che cosa puoi fare", "Notifiche"],
    ways: [
      {
        title: "Associata al tuo Desktop",
        short: "Una connessione diretta e cifrata, senza account. Il tuo computer deve essere acceso, con l’ultima versione di Desktop. Le notifiche arrivano mentre l’app è aperta.",
        body: "Telefono e computer parlano direttamente, su un canale cifrato e senza account. Una casella temporanea scambia solo i dati di connessione.",
        rows: [
          "Apri Impostazioni ▸ Mobile in Desktop, inquadra il suo codice QR e lascia che il computer legga il codice sul telefono. Un telefono può associarsi a più Desktop.",
          "Sulla stessa Wi-Fi o, fuori casa, su una rete privata come Tailscale. Il computer deve essere acceso, con l’ultima versione di Desktop.",
          "Tutto ciò che Desktop le permette, anche unire una pull request. Quando lanci una Spec su un rail vedi il suo limite di tempo e di denaro. Ciò che non si può annullare mostra che cosa farà, poi aspetta il tuo sì.",
          "Mentre l’app è aperta.",
        ],
      },
      {
        title: "Tramite Specrails Cloud",
        short: "Accedi, e leggi, rispondi e lanci da ovunque. Le notifiche arrivano anche con l’app chiusa. Per il resto, come unire una pull request, associa il telefono.",
        body: "Accedi, e i tuoi progetti arrivano sul telefono cifrati dai tuoi computer. Il server in mezzo non può leggerli.",
        rows: [
          "Accedi con GitHub e fai entrare il telefono da uno dei tuoi computer, se tutti e due mostrano le stesse lettere.",
          "Ovunque. Leggi i tuoi progetti anche con tutti i computer spenti, e ciò che chiedi a uno spento lo aspetta fino a un’ora.",
          "Lanciare una Spec o una catena, fermare una Spec o farla consegnare e rispondere all’agente di una missione, sui computer che autorizzi. Per il resto, come avviare una missione, dire sì a un Intent o unire una pull request, usa il computer o associa il telefono.",
          "Anche con l’app chiusa. Su un iPhone, quando è nella schermata Home.",
        ],
      },
    ],
    appDemo: "Vuoi solo dare un’occhiata? L’app ha una demo con dati di esempio.",
    signIn: "Accedi a Specrails Cloud",
    demoTitle: "Provala qui",
    tries: [
      "Unisci la pull request della Spec #47.",
      "Rispondigli e di’ sì al suo Intent.",
      "Tre Spec, una pull request.",
      "Alla Spec serve una chiave che solo tu puoi creare.",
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
        body: "只有你能决定的事，它会来问。走在路上回一句，在一张卡片上读完 Intent，同意一次就行。",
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
        body: "项目花了多少、花在哪些 Spec 和任务上，以及离上限还有多远。",
        alt: "项目分析与花费。",
      },
    ],
    tablet: "在平板上：列表与对话并排、两个任务并排、文件与差异并排，并支持键盘快捷键。",
    waysTitle: "两种使用方式",
    waysBody: "应用是同一个，工作始终在你的电脑上进行。可以只用一种，也可以两种同时用。",
    waysRows: ["如何开始", "在哪里可用", "可以做什么", "通知"],
    ways: [
      {
        title: "与你的 Desktop 配对",
        short: "加密直连，无需账户。电脑需保持开启，并使用最新版 Desktop。应用打开时才会收到通知。",
        body: "手机与电脑通过加密通道直接通信，无需账户。短时有效的信箱只交换连接信息。",
        rows: [
          "在 Desktop 中打开 设置 ▸ 移动端，扫描其二维码，再让电脑读取手机上显示的码。一部手机可以配对多台 Desktop。",
          "在同一 Wi-Fi 下；外出时，可使用 Tailscale 等私有网络。电脑需要开着，并使用最新版 Desktop。",
          "Desktop 允许的一切，包括合并。在 Rail 上启动 Spec 时，你会看到它的时间和花费上限。无法撤销的操作会先说明将做什么，并等待你确认。",
          "应用打开时。",
        ],
      },
      {
        title: "通过 Specrails Cloud",
        short: "登录后，在任何地方都能查看、回复和启动。应用关闭时也能收到通知。合并等其他操作，需要把手机与电脑配对。",
        body: "登录后，你的项目由你的电脑加密后传到手机，中间的服务器无法读取。",
        rows: [
          "使用 GitHub 登录，然后在你的一台电脑上允许手机进入：两边显示的字母要一样。",
          "任何地方。所有电脑都关着，也能查看项目；向关着的电脑提出的请求，最多会等它一小时。",
          "在你允许的电脑上启动 Spec 或链、停止 Spec 或让它交付，以及回复任务中的代理。开始任务、同意 Intent、合并等其他操作，请使用电脑，或把手机与电脑配对。",
          "应用关闭时也能收到。在 iPhone 上，需先添加到主屏幕。",
        ],
      },
    ],
    appDemo: "只想看看？应用自带使用示例数据的演示。",
    signIn: "登录 Specrails Cloud",
    demoTitle: "在这里试试",
    tries: [
      "合并 Spec #47 的拉取请求。",
      "回复它，然后同意它的 Intent。",
      "三个 Spec，一个拉取请求。",
      "它需要一个只有你能创建的密钥。",
    ],
  },
  ja: {
    hero: "返答も開始もマージも、スマートフォンから。",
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
        body: "あなたにしか決められないことを尋ねてきます。外出先で答え、一枚のカードで Intent を読み、一度「はい」と答えるだけです。",
        alt: "エージェントが質問し、答えを待っているミッション。",
      },
      {
        title: "チェーンを開始する",
        body: "複数の Spec を順番に、1つのブランチで、1つのプルリクエストへ。開始して、各ステップを追えます。",
        alt: "プロジェクトのレール。3つの Spec からなる、開始できるチェーン。",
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
        body: "プロジェクトのすべての Spec と、その状態。保存済み、実装中、停止、納品済み。",
        alt: "プロジェクトのボード。Spec とそれぞれの状態。",
      },
      {
        title: "すべてを検索",
        body: "ミッションとその会話、Spec、ファイル、プロジェクトをメニューから。",
        alt: "検索結果。一致したミッションと Spec。",
      },
      {
        title: "分析",
        body: "プロジェクトの支出、どの Spec やミッションに使ったか、上限まであとどれくらいか。",
        alt: "プロジェクトの分析と支出。",
      },
    ],
    tablet: "タブレットでは、リストと会話の横並び、2つのミッションの同時表示、ファイルと diff の横並び、キーボードショートカットに対応。",
    waysTitle: "2通りの使い方",
    waysBody: "どちらも同じアプリで、作業は必ずあなたのコンピューターで行われます。片方だけでも、両方同時でも使えます。",
    waysRows: ["始め方", "使える場所", "できること", "通知"],
    ways: [
      {
        title: "あなたの Desktop とペアリング",
        short: "暗号化された直接接続で、アカウントは要りません。コンピューターは起動したまま、最新の Desktop が必要です。通知はアプリを開いている間に届きます。",
        body: "スマートフォンとコンピューターが、暗号化されたチャネルで直接通信します。アカウントは要りません。短時間だけ使うメールボックスは、接続情報の交換にのみ使われます。",
        rows: [
          "Desktop の 設定 ▸ モバイル を開いて QR コードを読み取り、スマートフォンに表示されたコードをコンピューターに読ませます。1台のスマートフォンで複数の Desktop とペアリングできます。",
          "同じ Wi-Fi か、外出先では Tailscale などのプライベートネットワーク。コンピューターは起動したまま、最新の Desktop が必要です。",
          "マージを含め、Desktop が許可していることすべて。レールで Spec を開始するときは、時間と費用の上限が表示されます。取り消せない操作は、内容を示してから承認を待ちます。",
          "アプリを開いている間。",
        ],
      },
      {
        title: "Specrails Cloud を通して",
        short: "サインインすれば、どこからでも読んで、答えて、開始できます。通知はアプリを閉じていても届きます。マージなど、そのほかの操作にはペアリングが必要です。",
        body: "サインインすると、あなたのコンピューターが暗号化したプロジェクトがスマートフォンに届きます。間にあるサーバーは中身を読めません。",
        rows: [
          "GitHub でサインインし、両方の画面に同じ文字が表示されたら、あなたのコンピューターでスマートフォンを許可します。",
          "どこでも。すべてのコンピューターの電源が切れていてもプロジェクトを読めます。電源が切れているコンピューターへの依頼は、最長1時間待ちます。",
          "Spec やチェーンの開始、Spec の停止や納品の依頼、ミッションのエージェントへの返答。どれも、あなたが許可したコンピューターでできます。ミッションの開始、Intent の承認、マージなど、そのほかのことは、コンピューターで行うか、スマートフォンをペアリングしてください。",
          "アプリを閉じていても届きます。iPhone では、ホーム画面に追加してからです。",
        ],
      },
    ],
    appDemo: "見てみるだけなら、サンプルデータのデモがあります。",
    signIn: "Specrails Cloud にサインイン",
    demoTitle: "ここで試す",
    tries: [
      "Spec #47 のプルリクエストをマージ。",
      "答えて、Intent に「はい」と言います。",
      "3つの Spec、1つのプルリクエスト。",
      "あなたにしか作れないキーが必要です。",
    ],
  },
};
