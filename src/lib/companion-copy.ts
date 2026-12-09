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
  /** Delivery review, Needs you inbox, live mission, stopped run. In this order. */
  moments: [CompanionMoment, CompanionMoment, CompanionMoment, CompanionMoment];
  /** /companion only: board & rails, search, analytics. In this order. */
  moreTitle: string;
  more: [CompanionMoment, CompanionMoment, CompanionMoment];
  tablet: string;
  /** /companion only: how pairing and the connection work. */
  howTitle: string;
  how: { title: string; body: string }[];
  /** Label of the playable replica, to tell it apart from the real screens. */
  demoTitle: string;
  /** One line per moment (same order): what to do in the replica to live it. */
  tries: [string, string, string, string];
}

export const COMPANION_COPY: Record<LanguageId, CompanionCopy> = {
  en: {
    hero: "Decide deliveries and steer missions from your phone, too.",
    discover: "Discover Companion",
    caption: "Desktop does the work. Your phone makes the calls.",
    screensTitle: "What you do from the phone",
    screensNote: "Real Companion screens, demo data.",
    moments: [
      {
        title: "Decide a delivery",
        body: "See what changed, how it was checked and what to look at, with the diff. Create the pull request, merge, request changes or fix CI.",
        alt: "Delivery review: ready for review, what changed, how it was checked, files changed and a Create the pull request button.",
      },
      {
        title: "Answer what needs you",
        body: "Agent questions and finished reviews wait in one Needs you inbox, grouped by project. Answer, review or snooze in a tap.",
        alt: "Needs you inbox: an agent question with Answer and a ready review with Review changes and Create draft PR.",
      },
      {
        title: "Steer a live mission",
        body: "Follow the reply as it streams. Queue the next message or steer now, attach a photo or file, or branch from any turn.",
        alt: "Mission conversation with an implementation card per repository, a queued message and the mission composer.",
      },
      {
        title: "Recover a stopped run",
        body: "See why it stopped and pick Desktop’s own recovery move: continue, add an instruction, go to review or start over.",
        alt: "Failed run stopped at check, with Continue recommended, other recovery moves, cost, duration and steps.",
      },
    ],
    moreTitle: "The rest of your projects, too",
    more: [
      {
        title: "Board and rails",
        body: "Specs by status, rails with their loop and engine. Launch one rail, or all of them after a cost preview.",
        alt: "Rails tab: three rails with their specs, Launch and Cancel buttons.",
      },
      {
        title: "Search everything",
        body: "Missions and their messages, specs, runs, files and projects, from the menu.",
        alt: "Search results grouped into missions and specs.",
      },
      {
        title: "Analytics",
        body: "AI spend, runs, tokens and failure rate over 7, 30 or 90 days, per provider.",
        alt: "Project analytics: AI spend, runs, tokens, average per run and failure rate.",
      },
    ],
    tablet:
      "On a tablet: the list beside the conversation, two missions side by side, files beside the diff and keyboard shortcuts.",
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
      "Review #14 and create the pull request.",
      "Answer the agent and the run moves on.",
      "Steer the turn with a queued message.",
      "Continue the run that failed at check.",
    ],
  },
  es: {
    hero: "Decide entregas y guía misiones también desde el móvil.",
    discover: "Descubrir Companion",
    caption: "Desktop hace el trabajo. Tú decides desde el móvil.",
    screensTitle: "Lo que haces desde el móvil",
    screensNote: "Pantallas reales de Companion, datos de demo.",
    moments: [
      {
        title: "Decide una entrega",
        body: "Mira qué cambió, cómo se comprobó y qué revisar, con el diff. Crea la pull request, fusiona, pide cambios o arregla la CI.",
        alt: "Revisión de entrega: lista para revisar, qué cambió, cómo se comprobó, archivos cambiados y el botón Create the pull request.",
      },
      {
        title: "Responde a lo que te necesita",
        body: "Las preguntas del agente y las revisiones listas esperan en una sola bandeja, Needs you, agrupada por proyecto. Responde, revisa o pospón con un toque.",
        alt: "Bandeja Needs you: una pregunta del agente con Answer y una revisión lista con Review changes y Create draft PR.",
      },
      {
        title: "Guía una misión en marcha",
        body: "Sigue la respuesta mientras llega. Deja el siguiente mensaje en cola o reconduce ya, adjunta una foto o un archivo, o bifurca desde cualquier turno.",
        alt: "Conversación de una misión con una tarjeta de implementación por repositorio, un mensaje en cola y el compositor.",
      },
      {
        title: "Recupera una ejecución detenida",
        body: "Mira por qué se paró y elige el paso de recuperación que propone Desktop: continuar, añadir una indicación, pasar a revisión o empezar de nuevo.",
        alt: "Ejecución detenida en la comprobación, con Continue recomendado, otras opciones de recuperación, coste, duración y pasos.",
      },
    ],
    moreTitle: "Y el resto de tus proyectos",
    more: [
      {
        title: "Tablero y rails",
        body: "Specs por estado, rails con su loop y su motor. Lanza un rail, o todos tras ver el coste previsto.",
        alt: "Pestaña Rails: tres rails con sus specs y los botones Launch y Cancel.",
      },
      {
        title: "Busca en todo",
        body: "Misiones y sus mensajes, specs, ejecuciones, archivos y proyectos, desde el menú.",
        alt: "Resultados de búsqueda agrupados en misiones y specs.",
      },
      {
        title: "Analítica",
        body: "Gasto en IA, ejecuciones, tokens y tasa de fallos en 7, 30 o 90 días, por proveedor.",
        alt: "Analítica del proyecto: gasto en IA, ejecuciones, tokens, media por ejecución y tasa de fallos.",
      },
    ],
    tablet:
      "En tablet: la lista junto a la conversación, dos misiones lado a lado, archivos junto al diff y atajos de teclado.",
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
      "Revisa la #14 y crea la pull request.",
      "Responde al agente y la ejecución sigue.",
      "Redirige el turno con un mensaje en cola.",
      "Continúa la ejecución que falló en la comprobación.",
    ],
  },
  fr: {
    hero: "Tranchez les livraisons et orientez les missions depuis votre téléphone.",
    discover: "Découvrir Companion",
    caption: "Desktop fait le travail. Vous décidez depuis votre téléphone.",
    screensTitle: "Ce que vous faites depuis le téléphone",
    screensNote: "Écrans réels de Companion, données de démo.",
    moments: [
      {
        title: "Trancher une livraison",
        body: "Voyez ce qui a changé, comment c’est vérifié et quoi regarder, avec le diff. Créez la pull request, fusionnez, demandez des changements ou réparez la CI.",
        alt: "Revue de livraison : prête pour revue, changements, vérifications, fichiers modifiés et bouton Create the pull request.",
      },
      {
        title: "Répondre à ce qui vous attend",
        body: "Les questions de l’agent et les revues prêtes attendent dans une seule boîte, Needs you, classée par projet. Répondez, relisez ou reportez d’un geste.",
        alt: "Boîte Needs you : une question de l’agent avec Answer et une revue prête avec Review changes et Create draft PR.",
      },
      {
        title: "Orienter une mission en cours",
        body: "Suivez la réponse en direct. Mettez le message suivant en file ou réorientez tout de suite, joignez une photo ou un fichier, ou créez une branche depuis n’importe quel tour.",
        alt: "Conversation de mission avec une carte d’implémentation par dépôt, un message en file et la zone de saisie.",
      },
      {
        title: "Relancer une exécution arrêtée",
        body: "Voyez pourquoi elle s’est arrêtée et choisissez la reprise proposée par Desktop : continuer, ajouter une instruction, passer en revue ou recommencer.",
        alt: "Exécution arrêtée à la vérification, avec Continue recommandé, d’autres options de reprise, coût, durée et étapes.",
      },
    ],
    moreTitle: "Et le reste de vos projets",
    more: [
      {
        title: "Tableau et rails",
        body: "Les specs par statut, les rails avec leur boucle et leur moteur. Lancez un rail, ou tous après un aperçu du coût.",
        alt: "Onglet Rails : trois rails avec leurs specs, boutons Launch et Cancel.",
      },
      {
        title: "Tout rechercher",
        body: "Missions et messages, specs, exécutions, fichiers et projets, depuis le menu.",
        alt: "Résultats de recherche regroupés en missions et specs.",
      },
      {
        title: "Analyses",
        body: "Dépenses IA, exécutions, tokens et taux d’échec sur 7, 30 ou 90 jours, par fournisseur.",
        alt: "Analyses du projet : dépenses IA, exécutions, tokens, moyenne par exécution et taux d’échec.",
      },
    ],
    tablet:
      "Sur tablette : la liste à côté de la conversation, deux missions côte à côte, les fichiers à côté du diff et des raccourcis clavier.",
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
      "Relisez la #14 et créez la pull request.",
      "Répondez à l'agent, l'exécution reprend.",
      "Réorientez le tour avec un message en file.",
      "Relancez l'exécution arrêtée à la vérification.",
    ],
  },
  de: {
    hero: "Lieferungen entscheiden und Missionen lenken – auch vom Handy.",
    discover: "Companion entdecken",
    caption: "Desktop macht die Arbeit. Du entscheidest vom Handy aus.",
    screensTitle: "Was du vom Handy aus erledigst",
    screensNote: "Echte Companion-Bildschirme, Demodaten.",
    moments: [
      {
        title: "Über eine Lieferung entscheiden",
        body: "Sieh, was sich geändert hat, wie es geprüft wurde und worauf du achten solltest, samt Diff. Pull Request erstellen, mergen, Änderungen anfordern oder CI reparieren.",
        alt: "Lieferungsprüfung: bereit zur Prüfung, Änderungen, Prüfungen, geänderte Dateien und die Schaltfläche Create the pull request.",
      },
      {
        title: "Beantworten, was auf dich wartet",
        body: "Fragen des Agenten und fertige Reviews landen in einem Needs-you-Posteingang, nach Projekt gruppiert. Antworten, prüfen oder zurückstellen mit einem Tipp.",
        alt: "Posteingang Needs you: eine Agentenfrage mit Answer und ein fertiges Review mit Review changes und Create draft PR.",
      },
      {
        title: "Eine laufende Mission lenken",
        body: "Verfolge die Antwort live. Reihe die nächste Nachricht ein oder lenke sofort um, hänge ein Foto oder eine Datei an oder zweige von jedem Schritt ab.",
        alt: "Missionsgespräch mit einer Implementierungskarte pro Repository, einer eingereihten Nachricht und dem Eingabefeld.",
      },
      {
        title: "Einen gestoppten Lauf retten",
        body: "Sieh, warum er angehalten hat, und wähle den Wiederherstellungsschritt von Desktop: fortsetzen, eine Anweisung ergänzen, zum Review gehen oder neu starten.",
        alt: "Bei der Prüfung gestoppter Lauf mit empfohlenem Continue, weiteren Optionen, Kosten, Dauer und Schritten.",
      },
    ],
    moreTitle: "Und der Rest deiner Projekte",
    more: [
      {
        title: "Board und Rails",
        body: "Specs nach Status, Rails mit Loop und Engine. Starte ein Rail oder alle nach einer Kostenvorschau.",
        alt: "Tab Rails: drei Rails mit ihren Specs und den Schaltflächen Launch und Cancel.",
      },
      {
        title: "Alles durchsuchen",
        body: "Missionen samt Nachrichten, Specs, Läufe, Dateien und Projekte – direkt aus dem Menü.",
        alt: "Suchergebnisse, gruppiert nach Missionen und Specs.",
      },
      {
        title: "Analysen",
        body: "KI-Ausgaben, Läufe, Tokens und Fehlerquote über 7, 30 oder 90 Tage, pro Anbieter.",
        alt: "Projektanalysen: KI-Ausgaben, Läufe, Tokens, Durchschnitt pro Lauf und Fehlerquote.",
      },
    ],
    tablet:
      "Auf dem Tablet: Liste neben dem Gespräch, zwei Missionen nebeneinander, Dateien neben dem Diff und Tastenkürzel.",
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
      "Prüfe #14 und erstelle den Pull Request.",
      "Antworte dem Agenten, der Lauf geht weiter.",
      "Lenke den Zug mit einer wartenden Nachricht.",
      "Setze den am Check gescheiterten Lauf fort.",
    ],
  },
  pt: {
    hero: "Decida entregas e conduza missões também pelo celular.",
    discover: "Conhecer o Companion",
    caption: "O Desktop faz o trabalho. Você decide pelo celular.",
    screensTitle: "O que você faz pelo celular",
    screensNote: "Telas reais do Companion, dados de demonstração.",
    moments: [
      {
        title: "Decida uma entrega",
        body: "Veja o que mudou, como foi verificado e o que conferir, com o diff. Crie a pull request, faça o merge, peça alterações ou corrija a CI.",
        alt: "Revisão de entrega: pronta para revisão, o que mudou, como foi verificado, arquivos alterados e o botão Create the pull request.",
      },
      {
        title: "Responda ao que precisa de você",
        body: "Perguntas do agente e revisões prontas ficam numa única caixa, Needs you, agrupada por projeto. Responda, revise ou adie com um toque.",
        alt: "Caixa Needs you: uma pergunta do agente com Answer e uma revisão pronta com Review changes e Create draft PR.",
      },
      {
        title: "Conduza uma missão em andamento",
        body: "Acompanhe a resposta em tempo real. Deixe a próxima mensagem na fila ou redirecione agora, anexe uma foto ou arquivo, ou ramifique de qualquer turno.",
        alt: "Conversa de missão com um cartão de implementação por repositório, uma mensagem na fila e o campo de mensagem.",
      },
      {
        title: "Recupere uma execução parada",
        body: "Veja por que ela parou e escolha a recuperação sugerida pelo Desktop: continuar, adicionar uma instrução, ir para a revisão ou recomeçar.",
        alt: "Execução parada na verificação, com Continue recomendado, outras opções de recuperação, custo, duração e etapas.",
      },
    ],
    moreTitle: "E o resto dos seus projetos",
    more: [
      {
        title: "Quadro e rails",
        body: "Specs por status, rails com seu loop e motor. Lance um rail, ou todos depois de ver o custo previsto.",
        alt: "Aba Rails: três rails com suas specs e os botões Launch e Cancel.",
      },
      {
        title: "Busque tudo",
        body: "Missões e mensagens, specs, execuções, arquivos e projetos, direto do menu.",
        alt: "Resultados de busca agrupados em missões e specs.",
      },
      {
        title: "Análises",
        body: "Gasto com IA, execuções, tokens e taxa de falhas em 7, 30 ou 90 dias, por provedor.",
        alt: "Análises do projeto: gasto com IA, execuções, tokens, média por execução e taxa de falhas.",
      },
    ],
    tablet:
      "No tablet: a lista ao lado da conversa, duas missões lado a lado, arquivos ao lado do diff e atalhos de teclado.",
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
      "Revise a #14 e crie o pull request.",
      "Responda ao agente e a execução segue.",
      "Redirecione o turno com uma mensagem na fila.",
      "Continue a execução que falhou na verificação.",
    ],
  },
  it: {
    hero: "Decidi le consegne e guida le missioni anche dal telefono.",
    discover: "Scopri Companion",
    caption: "Desktop fa il lavoro. Tu decidi dal telefono.",
    screensTitle: "Cosa fai dal telefono",
    screensNote: "Schermate reali di Companion, dati demo.",
    moments: [
      {
        title: "Decidi una consegna",
        body: "Vedi cosa è cambiato, come è stato verificato e cosa guardare, con il diff. Crea la pull request, fai il merge, chiedi modifiche o sistema la CI.",
        alt: "Revisione della consegna: pronta, cosa è cambiato, come è stato verificato, file modificati e il pulsante Create the pull request.",
      },
      {
        title: "Rispondi a ciò che ti aspetta",
        body: "Domande dell’agente e revisioni pronte aspettano in un’unica casella, Needs you, raggruppata per progetto. Rispondi, rivedi o rimanda con un tocco.",
        alt: "Casella Needs you: una domanda dell’agente con Answer e una revisione pronta con Review changes e Create draft PR.",
      },
      {
        title: "Guida una missione in corso",
        body: "Segui la risposta in tempo reale. Metti in coda il prossimo messaggio o correggi subito la rotta, allega una foto o un file, o crea un ramo da qualsiasi turno.",
        alt: "Conversazione di missione con una scheda di implementazione per repository, un messaggio in coda e il campo di scrittura.",
      },
      {
        title: "Recupera un’esecuzione ferma",
        body: "Vedi perché si è fermata e scegli il recupero proposto da Desktop: continua, aggiungi un’istruzione, passa alla revisione o ricomincia.",
        alt: "Esecuzione ferma al controllo, con Continue consigliato, altre opzioni di recupero, costo, durata e passaggi.",
      },
    ],
    moreTitle: "E il resto dei tuoi progetti",
    more: [
      {
        title: "Bacheca e rail",
        body: "Spec per stato, rail con il loro loop e motore. Avvia un rail, o tutti dopo l’anteprima del costo.",
        alt: "Scheda Rails: tre rail con le loro spec e i pulsanti Launch e Cancel.",
      },
      {
        title: "Cerca ovunque",
        body: "Missioni e messaggi, spec, esecuzioni, file e progetti, dal menu.",
        alt: "Risultati di ricerca raggruppati in missioni e spec.",
      },
      {
        title: "Analisi",
        body: "Spesa IA, esecuzioni, token e tasso di errore su 7, 30 o 90 giorni, per provider.",
        alt: "Analisi del progetto: spesa IA, esecuzioni, token, media per esecuzione e tasso di errore.",
      },
    ],
    tablet:
      "Su tablet: l’elenco accanto alla conversazione, due missioni affiancate, i file accanto al diff e scorciatoie da tastiera.",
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
      "Rivedi la #14 e crea la pull request.",
      "Rispondi all'agente e l'esecuzione prosegue.",
      "Indirizza il turno con un messaggio in coda.",
      "Riprendi l'esecuzione fallita al controllo.",
    ],
  },
  zh: {
    hero: "也能用手机审定交付、引导任务。",
    discover: "了解 Companion",
    caption: "工作由 Desktop 完成，决定由你在手机上做出。",
    screensTitle: "在手机上可以做什么",
    screensNote: "Companion 真实界面，演示数据。",
    moments: [
      {
        title: "审定一次交付",
        body: "查看改了什么、如何验证、需要关注哪里，并附带差异。创建拉取请求、合并、要求修改或修复 CI。",
        alt: "交付审查：待审查、变更内容、验证方式、变更文件，以及 Create the pull request 按钮。",
      },
      {
        title: "回复待你处理的事项",
        body: "Agent 的提问和已就绪的审查集中在 Needs you 收件箱，按项目分组。一点即可回复、审查或稍后处理。",
        alt: "Needs you 收件箱：一条带 Answer 的 Agent 提问，以及带 Review changes 和 Create draft PR 的就绪审查。",
      },
      {
        title: "引导进行中的任务",
        body: "实时查看回复。把下一条消息排入队列或立即调整方向，附加照片或文件，或从任意一轮创建分支。",
        alt: "任务对话：每个仓库一张实现卡片、一条排队消息和输入框。",
      },
      {
        title: "恢复中断的运行",
        body: "查看停止原因，并选择 Desktop 给出的恢复操作：继续、补充指令、转入审查或重新开始。",
        alt: "在检查步骤停止的运行，推荐 Continue，另有其他恢复选项、成本、耗时和步骤。",
      },
    ],
    moreTitle: "项目的其他部分也在手边",
    more: [
      {
        title: "看板与轨道",
        body: "按状态查看规格，轨道附带循环和引擎。启动单条轨道，或预览成本后全部启动。",
        alt: "Rails 标签页：三条轨道及其规格，带 Launch 和 Cancel 按钮。",
      },
      {
        title: "全局搜索",
        body: "在菜单中搜索任务及其消息、规格、运行、文件和项目。",
        alt: "按任务和规格分组的搜索结果。",
      },
      {
        title: "分析",
        body: "按提供商查看 7、30 或 90 天内的 AI 花费、运行次数、Token 和失败率。",
        alt: "项目分析：AI 花费、运行次数、Token、单次平均和失败率。",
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
      "审阅 #14 并创建拉取请求。",
      "回答智能体，运行继续。",
      "用排队的消息引导当前回合。",
      "继续在检查处失败的运行。",
    ],
  },
  ja: {
    hero: "デリバリーの判断もミッションの舵取りも、スマートフォンから。",
    discover: "Companion を知る",
    caption: "作業は Desktop が。判断はスマートフォンから。",
    screensTitle: "スマートフォンでできること",
    screensNote: "実際の Companion 画面、デモデータ。",
    moments: [
      {
        title: "デリバリーを判断する",
        body: "何が変わり、どう検証され、どこを見るべきかを diff と一緒に確認。プルリクエストの作成、マージ、修正依頼、CI の修正まで。",
        alt: "デリバリーのレビュー：レビュー待ち、変更内容、検証方法、変更ファイル、Create the pull request ボタン。",
      },
      {
        title: "対応待ちに答える",
        body: "エージェントからの質問と準備ができたレビューは、プロジェクト別の Needs you 受信箱にまとまります。回答、レビュー、後回しもワンタップ。",
        alt: "Needs you 受信箱：Answer 付きのエージェントの質問と、Review changes と Create draft PR 付きのレビュー。",
      },
      {
        title: "進行中のミッションを舵取りする",
        body: "返信をリアルタイムで追い、次のメッセージをキューに入れるか今すぐ方向修正。写真やファイルの添付、任意のターンからの分岐も可能です。",
        alt: "リポジトリごとの実装カード、キュー内のメッセージ、入力欄があるミッションの会話。",
      },
      {
        title: "止まった実行を復旧する",
        body: "止まった理由を確認し、Desktop が提示する復旧手段を選択。続行、指示を追加、レビューへ進む、やり直しから選べます。",
        alt: "チェックで停止した実行。推奨の Continue、その他の復旧手段、コスト、所要時間、ステップ。",
      },
    ],
    moreTitle: "プロジェクトのほかの部分も",
    more: [
      {
        title: "ボードと rail",
        body: "ステータス別の spec、ループとエンジン付きの rail。rail を1本ずつ、またはコストを確認してからすべて起動。",
        alt: "Rails タブ：spec を持つ3本の rail と Launch、Cancel ボタン。",
      },
      {
        title: "すべてを検索",
        body: "ミッションとメッセージ、spec、実行、ファイル、プロジェクトをメニューから検索。",
        alt: "ミッションと spec に分類された検索結果。",
      },
      {
        title: "分析",
        body: "AI の支出、実行数、トークン、失敗率を 7・30・90 日でプロバイダー別に。",
        alt: "プロジェクト分析：AI の支出、実行数、トークン、1回あたりの平均、失敗率。",
      },
    ],
    tablet:
      "タブレットでは、リストと会話の横並び、2つのミッションの同時表示、ファイルと diff の横並び、キーボードショートカットに対応。",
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
      "#14 をレビューしてプルリクエストを作成。",
      "エージェントに回答すると実行が進みます。",
      "キューのメッセージでターンを誘導。",
      "チェックで失敗した実行を続行。",
    ],
  },
};
