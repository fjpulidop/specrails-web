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
    hero: "Follow missions from your phone with Companion.",
    discover: "Discover Companion",
    caption: "Earlier version · sample data. Interactive example with fictional data. The PWA demo is read-only.",
    screensTitle: "The mobile companion",
    screensNote: "English examples with fictional data, December 2026.",
    moments: [
      {
        title: "Decide a delivery",
        body: "Desktop 4 · Check the evidence and independent review. Approve live delivery. On a rail the agent opens the draft PR automatically. You decide when to merge.",
        alt: "Delivery review: ready for review, what changed, how it was checked, files changed and a Create the pull request button.",
      },
      {
        title: "Answer what needs you",
        body: "Agent questions and finished reviews wait in one Needs you inbox, grouped by project. Answer, review or snooze in a tap.",
        alt: "Needs you inbox: an agent question with Answer and a ready review with Review changes and Create draft PR.",
      },
      {
        title: "Steer a live mission",
        body: "Follow the reply as it streams. Queue the next message or steer now, attach a photo or file, or branch from any turn. Attachments do not work with local engines.",
        alt: "Mission conversation with an implementation card per repository, a queued message and the mission composer.",
      },
      {
        title: "Recover a stopped run",
        body: "Alerts appear only while the app is open.",
        alt: "Failed run stopped at check, with Continue recommended, other recovery moves, cost, duration and steps.",
      },
    ],
    moreTitle: "The rest of your projects, too",
    more: [
      {
        title: "Board and rails",
        body: "Desktop 4 · Build live or launch on a rail with time and spending limits.",
        alt: "Rails tab: three rails with their specs, Launch and Cancel buttons.",
      },
      {
        title: "Search everything",
        body: "Search in the menu finds missions (titles and messages), Specs, files and projects, grouped by kind.",
        alt: "Search results grouped into missions and specs.",
      },
      {
        title: "Analytics",
        body: "Analytics shows AI spend and its trend and tokens, for 7, 30 or 90 days and per provider.",
        alt: "Project analytics: AI spend, runs, tokens, average per run and failure rate.",
      },
    ],
    tablet:
      "On a wide screen, missions show the list next to the conversation, and two missions side by side. With a keyboard, ⌘↵ sends, Esc goes back and ⌘1–3 switch sections.",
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
        body: "The phone follows the same rules as Desktop's MCP server. Settings ▸ MCP on Desktop decides what it may do: make changes, spend money on AI work, or take steps that cannot be undone. A switched-off action says so on the phone.",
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
    hero: "Sigue tus misiones desde el móvil con Companion.",
    discover: "Descubrir Companion",
    caption: "Versión anterior · datos de ejemplo. Simulación interactiva con datos ficticios. La demo de la PWA es de solo lectura.",
    screensTitle: "La app complementaria móvil",
    screensNote: "Ejemplos en inglés con datos ficticios, diciembre de 2026.",
    moments: [
      {
        title: "Decide una entrega",
        body: "Desktop 4 · Comprueba las pruebas y la revisión independiente. En vivo apruebas la entrega. En un rail el agente abre la PR en borrador automáticamente. Tú decides cuándo fusionar.",
        alt: "Revisión de entrega: lista para revisar, qué cambió, cómo se comprobó, archivos cambiados y el botón Create the pull request.",
      },
      {
        title: "Responde a lo que te necesita",
        body: "Las preguntas del agente y las revisiones listas esperan en una sola bandeja, Needs you, agrupada por proyecto. Responde, revisa o pospón con un toque.",
        alt: "Bandeja Needs you: una pregunta del agente con Answer y una revisión lista con Review changes y Create draft PR.",
      },
      {
        title: "Guía una misión en marcha",
        body: "Sigue la respuesta mientras llega. Deja el siguiente mensaje en cola o reconduce ya, adjunta una foto o un archivo, o bifurca desde cualquier turno. Los adjuntos no funcionan con motores locales.",
        alt: "Conversación de una misión con una tarjeta de implementación por repositorio, un mensaje en cola y el compositor.",
      },
      {
        title: "Recupera una ejecución detenida",
        body: "Solo hay avisos con la aplicación abierta.",
        alt: "Ejecución detenida en la comprobación, con Continue recomendado, otras opciones de recuperación, coste, duración y pasos.",
      },
    ],
    moreTitle: "Y el resto de tus proyectos",
    more: [
      {
        title: "Tablero y rails",
        body: "Desktop 4 · Construye en vivo o lanza en un rail con límites de tiempo y gasto.",
        alt: "Pestaña Rails: tres rails con sus specs y los botones Launch y Cancel.",
      },
      {
        title: "Busca en todo",
        body: "Buscar, en el menú, encuentra misiones (títulos y mensajes), Specs, archivos y proyectos, agrupados por tipo.",
        alt: "Resultados de búsqueda agrupados en misiones y specs.",
      },
      {
        title: "Analítica",
        body: "Analíticas muestra el gasto en IA y su tendencia, y los tokens, para 7, 30 o 90 días y por proveedor.",
        alt: "Analítica del proyecto: gasto en IA, ejecuciones, tokens, media por ejecución y tasa de fallos.",
      },
    ],
    tablet:
      "En una pantalla ancha, las misiones muestran la lista junto a la conversación, y dos misiones lado a lado. Con teclado, ⌘↵ envía, Esc vuelve atrás y ⌘1–3 cambia de sección.",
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
        body: "El móvil sigue las mismas reglas que el servidor MCP de Desktop. Ajustes ▸ MCP en Desktop decide lo que puede hacer: hacer cambios, gastar dinero en trabajo de IA o dar pasos que no se pueden deshacer. Si una acción está desactivada, el móvil lo dice.",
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
    hero: "Suivez vos missions sur mobile avec Companion.",
    discover: "Découvrir Companion",
    caption: "Version précédente · données fictives. Simulation interactive avec données fictives. La démo PWA est en lecture seule.",
    screensTitle: "Le compagnon mobile",
    screensNote: "Exemples en anglais avec données fictives, décembre 2026.",
    moments: [
      {
        title: "Trancher une livraison",
        body: "Desktop 4 · Consultez les preuves et la revue indépendante. En direct, approuvez la livraison. Sur un rail, l’agent ouvre automatiquement la PR en brouillon. Vous décidez de la fusion.",
        alt: "Revue de livraison : prête pour revue, changements, vérifications, fichiers modifiés et bouton Create the pull request.",
      },
      {
        title: "Répondre à ce qui vous attend",
        body: "Les questions de l’agent et les revues prêtes attendent dans une seule boîte, Needs you, classée par projet. Répondez, relisez ou reportez d’un geste.",
        alt: "Boîte Needs you : une question de l’agent avec Answer et une revue prête avec Review changes et Create draft PR.",
      },
      {
        title: "Orienter une mission en cours",
        body: "Suivez la réponse en direct. Mettez le message suivant en file ou réorientez tout de suite, joignez une photo ou un fichier, ou créez une branche depuis n’importe quel tour. Les pièces jointes ne fonctionnent pas avec les moteurs locaux.",
        alt: "Conversation de mission avec une carte d’implémentation par dépôt, un message en file et la zone de saisie.",
      },
      {
        title: "Relancer une exécution arrêtée",
        body: "Les alertes nécessitent que l’application reste ouverte.",
        alt: "Exécution arrêtée à la vérification, avec Continue recommandé, d’autres options de reprise, coût, durée et étapes.",
      },
    ],
    moreTitle: "Et le reste de vos projets",
    more: [
      {
        title: "Tableau et rails",
        body: "Desktop 4 · Construisez en direct ou lancez sur un rail avec des limites de durée et de dépenses.",
        alt: "Onglet Rails : trois rails avec leurs specs, boutons Launch et Cancel.",
      },
      {
        title: "Tout rechercher",
        body: "Rechercher, dans le menu, trouve les missions (titres et messages), les Specs, les fichiers et les projets, regroupés par type.",
        alt: "Résultats de recherche regroupés en missions et specs.",
      },
      {
        title: "Analyses",
        body: "Analytics montre la dépense d'IA, sa tendance et les tokens, sur 7, 30 ou 90 jours et par fournisseur.",
        alt: "Analyses du projet : dépenses IA, exécutions, tokens, moyenne par exécution et taux d’échec.",
      },
    ],
    tablet:
      "Sur un grand écran, les missions affichent la liste à côté de la conversation, et deux missions côte à côte. Au clavier, ⌘↵ envoie, Esc revient en arrière et ⌘1–3 change de section.",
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
        body: "Le téléphone suit les mêmes règles que le serveur MCP de Desktop. Paramètres ▸ MCP sur Desktop décide de ce qu'il peut faire : faire des modifications, dépenser de l'argent en travail d'IA, ou faire des actions irréversibles. Une action désactivée le signale sur le téléphone.",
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
    hero: "Verfolge Missionen mit Companion auf dem Handy.",
    discover: "Companion entdecken",
    caption: "Ältere Version · Beispieldaten. Interaktive Simulation mit Beispieldaten. Die PWA-Demo ist schreibgeschützt.",
    screensTitle: "Der mobile Companion",
    screensNote: "Englische Beispiele mit fiktiven Daten, Dezember 2026.",
    moments: [
      {
        title: "Über eine Lieferung entscheiden",
        body: "Desktop 4 · Prüfe Nachweise und unabhängiges Review. Live bestätigst du die Lieferung. Auf einem Rail öffnet der Agent automatisch einen PR-Entwurf. Du entscheidest über den Merge.",
        alt: "Lieferungsprüfung: bereit zur Prüfung, Änderungen, Prüfungen, geänderte Dateien und die Schaltfläche Create the pull request.",
      },
      {
        title: "Beantworten, was auf dich wartet",
        body: "Fragen des Agenten und fertige Reviews landen in einem Needs-you-Posteingang, nach Projekt gruppiert. Antworten, prüfen oder zurückstellen mit einem Tipp.",
        alt: "Posteingang Needs you: eine Agentenfrage mit Answer und ein fertiges Review mit Review changes und Create draft PR.",
      },
      {
        title: "Eine laufende Mission lenken",
        body: "Verfolge die Antwort live. Reihe die nächste Nachricht ein oder lenke sofort um, hänge ein Foto oder eine Datei an oder zweige von jedem Schritt ab. Anhänge funktionieren mit lokalen Engines nicht.",
        alt: "Missionsgespräch mit einer Implementierungskarte pro Repository, einer eingereihten Nachricht und dem Eingabefeld.",
      },
      {
        title: "Einen gestoppten Lauf retten",
        body: "Benachrichtigungen gibt es nur bei geöffneter App.",
        alt: "Bei der Prüfung gestoppter Lauf mit empfohlenem Continue, weiteren Optionen, Kosten, Dauer und Schritten.",
      },
    ],
    moreTitle: "Und der Rest deiner Projekte",
    more: [
      {
        title: "Board und Rails",
        body: "Desktop 4 · Baue live oder starte auf einem Rail mit Zeit- und Ausgabenlimit.",
        alt: "Tab Rails: drei Rails mit ihren Specs und den Schaltflächen Launch und Cancel.",
      },
      {
        title: "Alles durchsuchen",
        body: "Suchen im Menü findet Missionen (Titel und Nachrichten), Specs, Dateien und Projekte, nach Art gruppiert.",
        alt: "Suchergebnisse, gruppiert nach Missionen und Specs.",
      },
      {
        title: "Analysen",
        body: "Analytics zeigt die KI-Ausgaben, ihren Trend und die Tokens, für 7, 30 oder 90 Tage und pro Anbieter.",
        alt: "Projektanalysen: KI-Ausgaben, Läufe, Tokens, Durchschnitt pro Lauf und Fehlerquote.",
      },
    ],
    tablet:
      "Auf einem breiten Bildschirm zeigen Missionen die Liste neben dem Gespräch, und zwei Missionen nebeneinander. Mit Tastatur sendet ⌘↵, Esc geht zurück und ⌘1–3 wechselt den Bereich.",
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
        body: "Das Smartphone folgt denselben Regeln wie der MCP-Server von Desktop. Einstellungen ▸ MCP in Desktop legt fest, was es darf: Änderungen vornehmen, Geld für KI-Arbeit ausgeben oder Schritte ausführen, die sich nicht rückgängig machen lassen. Eine abgeschaltete Aktion sagt das auf dem Smartphone.",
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
    hero: "Acompanhe missões no telemóvel com o Companion.",
    discover: "Conhecer o Companion",
    caption: "Versão anterior · dados de exemplo. Simulação interativa com dados fictícios. A demonstração da PWA é só de leitura.",
    screensTitle: "O companion móvel",
    screensNote: "Exemplos em inglês com dados fictícios, dezembro de 2026.",
    moments: [
      {
        title: "Decida uma entrega",
        body: "Desktop 4 · Verifique as provas e a revisão independente. Em direto aprova a entrega. Num rail o agente abre automaticamente a PR em rascunho. Decide quando integrar.",
        alt: "Revisão de entrega: pronta para revisão, o que mudou, como foi verificado, arquivos alterados e o botão Create the pull request.",
      },
      {
        title: "Responda ao que precisa de você",
        body: "Perguntas do agente e revisões prontas ficam numa única caixa, Needs you, agrupada por projeto. Responda, revise ou adie com um toque.",
        alt: "Caixa Needs you: uma pergunta do agente com Answer e uma revisão pronta com Review changes e Create draft PR.",
      },
      {
        title: "Conduza uma missão em andamento",
        body: "Acompanhe a resposta em tempo real. Deixe a próxima mensagem na fila ou redirecione agora, anexe uma foto ou arquivo, ou ramifique de qualquer turno. Os anexos não funcionam com motores locais.",
        alt: "Conversa de missão com um cartão de implementação por repositório, uma mensagem na fila e o campo de mensagem.",
      },
      {
        title: "Recupere uma execução parada",
        body: "Só há avisos com a aplicação aberta.",
        alt: "Execução parada na verificação, com Continue recomendado, outras opções de recuperação, custo, duração e etapas.",
      },
    ],
    moreTitle: "E o resto dos seus projetos",
    more: [
      {
        title: "Quadro e rails",
        body: "Desktop 4 · Construa em direto ou lance num rail com limites de tempo e gastos.",
        alt: "Aba Rails: três rails com suas specs e os botões Launch e Cancel.",
      },
      {
        title: "Busque tudo",
        body: "Procurar, no menu, encontra missões (títulos e mensagens), Specs, ficheiros e projetos, agrupados por tipo.",
        alt: "Resultados de busca agrupados em missões e specs.",
      },
      {
        title: "Análises",
        body: "As Análises mostram o gasto em IA, a sua tendência e os tokens, para 7, 30 ou 90 dias e por fornecedor.",
        alt: "Análises do projeto: gasto com IA, execuções, tokens, média por execução e taxa de falhas.",
      },
    ],
    tablet:
      "Num ecrã largo, as missões mostram a lista ao lado da conversa, e duas missões lado a lado. Com um teclado, ⌘↵ envia, Esc volta atrás e ⌘1–3 muda de secção.",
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
        body: "O telemóvel segue as mesmas regras que o servidor MCP do Desktop. Definições ▸ MCP, no Desktop, decide o que pode fazer: fazer alterações, gastar dinheiro em trabalho de IA ou dar passos que não se podem desfazer. Uma ação desativada diz-o no telemóvel.",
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
    hero: "Segui le missioni dal telefono con Companion.",
    discover: "Scopri Companion",
    caption: "Versione precedente · dati di esempio. Simulazione interattiva con dati fittizi. La demo PWA è in sola lettura.",
    screensTitle: "Il companion mobile",
    screensNote: "Esempi in inglese con dati fittizi, dicembre 2026.",
    moments: [
      {
        title: "Decidi una consegna",
        body: "Desktop 4 · Controlla le prove e la revisione indipendente. Dal vivo approvi la consegna. Su un rail l’agente apre automaticamente la PR in bozza. Decidi tu quando fare il merge.",
        alt: "Revisione della consegna: pronta, cosa è cambiato, come è stato verificato, file modificati e il pulsante Create the pull request.",
      },
      {
        title: "Rispondi a ciò che ti aspetta",
        body: "Domande dell’agente e revisioni pronte aspettano in un’unica casella, Needs you, raggruppata per progetto. Rispondi, rivedi o rimanda con un tocco.",
        alt: "Casella Needs you: una domanda dell’agente con Answer e una revisione pronta con Review changes e Create draft PR.",
      },
      {
        title: "Guida una missione in corso",
        body: "Segui la risposta in tempo reale. Metti in coda il prossimo messaggio o correggi subito la rotta, allega una foto o un file, o crea un ramo da qualsiasi turno. Gli allegati non funzionano con i motori locali.",
        alt: "Conversazione di missione con una scheda di implementazione per repository, un messaggio in coda e il campo di scrittura.",
      },
      {
        title: "Recupera un’esecuzione ferma",
        body: "Gli avvisi arrivano solo con l’app aperta.",
        alt: "Esecuzione ferma al controllo, con Continue consigliato, altre opzioni di recupero, costo, durata e passaggi.",
      },
    ],
    moreTitle: "E il resto dei tuoi progetti",
    more: [
      {
        title: "Bacheca e rail",
        body: "Desktop 4 · Costruisci dal vivo o avvia su un rail con limiti di tempo e spesa.",
        alt: "Scheda Rails: tre rail con le loro spec e i pulsanti Launch e Cancel.",
      },
      {
        title: "Cerca ovunque",
        body: "Cerca nel menu trova missioni (titoli e messaggi), Spec, file e progetti, raggruppati per tipo.",
        alt: "Risultati di ricerca raggruppati in missioni e spec.",
      },
      {
        title: "Analisi",
        body: "Statistiche mostra la spesa in IA e il suo andamento e i token, per 7, 30 o 90 giorni e per provider.",
        alt: "Analisi del progetto: spesa IA, esecuzioni, token, media per esecuzione e tasso di errore.",
      },
    ],
    tablet:
      "Su uno schermo largo, le missioni mostrano l’elenco accanto alla conversazione, e due missioni affiancate. Con una tastiera, ⌘↵ invia, Esc torna indietro e ⌘1–3 cambiano sezione.",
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
        body: "Il telefono segue le stesse regole del server MCP di Desktop. Impostazioni ▸ MCP su Desktop decide cosa può fare: fare modifiche, spendere denaro in lavoro di IA o compiere passi che non si possono annullare. Un’azione disattivata lo dice sul telefono.",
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
    hero: "用 Companion 在手机上跟进任务。",
    discover: "了解 Companion",
    caption: "旧版演示 · 示例数据. 交互模拟使用虚构数据。PWA 演示为只读。",
    screensTitle: "移动伴侣应用",
    screensNote: "英文示例使用虚构数据，2026 年 12 月。",
    moments: [
      {
        title: "审定一次交付",
        body: "Desktop 4 · 查看证据和独立审查结果。实时模式需要你批准交付。在 Rail 上，代理会自动创建草稿 PR。由你决定何时合并。",
        alt: "交付审查：待审查、变更内容、验证方式、变更文件，以及 Create the pull request 按钮。",
      },
      {
        title: "回复待你处理的事项",
        body: "Agent 的提问和已就绪的审查集中在 Needs you 收件箱，按项目分组。一点即可回复、审查或稍后处理。",
        alt: "Needs you 收件箱：一条带 Answer 的 Agent 提问，以及带 Review changes 和 Create draft PR 的就绪审查。",
      },
      {
        title: "引导进行中的任务",
        body: "实时查看回复。把下一条消息排入队列或立即调整方向，附加照片或文件，或从任意一轮创建分支。 附件不适用于本地引擎。",
        alt: "任务对话：每个仓库一张实现卡片、一条排队消息和输入框。",
      },
      {
        title: "恢复中断的运行",
        body: "仅在应用打开时收到提醒。",
        alt: "在检查步骤停止的运行，推荐 Continue，另有其他恢复选项、成本、耗时和步骤。",
      },
    ],
    moreTitle: "项目的其他部分也在手边",
    more: [
      {
        title: "看板与轨道",
        body: "Desktop 4 · 实时构建，或在 Rail 上启动并限制时间和费用。",
        alt: "Rails 标签页：三条轨道及其规格，带 Launch 和 Cancel 按钮。",
      },
      {
        title: "全局搜索",
        body: "菜单中的 搜索 可以查找任务（标题和消息）、Spec、文件和项目，并按类型分组。",
        alt: "按任务和规格分组的搜索结果。",
      },
      {
        title: "分析",
        body: "分析 显示 AI 花费及其趋势和 token，可以按 7、30 或 90 天以及按提供商查看。",
        alt: "项目分析：AI 花费、运行次数、Token、单次平均和失败率。",
      },
    ],
    tablet: "在宽屏上，任务列表会显示在对话旁边，也可以并排显示两个任务。使用键盘时，⌘↵ 发送，Esc 返回，⌘1–3 切换区域。",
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
        body: "手机遵循与 Desktop 的 MCP 服务器相同的规则。Desktop 上的 设置 ▸ MCP 决定它可以做什么：做出更改、在 AI 工作上花钱，或者执行无法撤销的步骤。被关闭的操作会在手机上说明这一点。",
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
    hero: "Companion でスマートフォンからミッションを確認できます。",
    discover: "Companion を知る",
    caption: "旧バージョン・サンプルデータ. 架空のデータによる操作体験です。PWA のデモは読み取り専用です。",
    screensTitle: "モバイルコンパニオン",
    screensNote: "英語の例には架空のデータを使用しています。2026 年 12 月。",
    moments: [
      {
        title: "デリバリーを判断する",
        body: "Desktop 4 · 証拠と独立したレビューを確認します。ライブでは納品を承認します。レールではエージェントが自動でドラフト PR を作成します。マージはあなたが決めます。",
        alt: "デリバリーのレビュー：レビュー待ち、変更内容、検証方法、変更ファイル、Create the pull request ボタン。",
      },
      {
        title: "対応待ちに答える",
        body: "エージェントからの質問と準備ができたレビューは、プロジェクト別の Needs you 受信箱にまとまります。回答、レビュー、後回しもワンタップ。",
        alt: "Needs you 受信箱：Answer 付きのエージェントの質問と、Review changes と Create draft PR 付きのレビュー。",
      },
      {
        title: "進行中のミッションを舵取りする",
        body: "返信をリアルタイムで追い、次のメッセージをキューに入れるか今すぐ方向修正。写真やファイルの添付、任意のターンからの分岐も可能です。 ローカルエンジンでは、添付ファイルは使えません。",
        alt: "リポジトリごとの実装カード、キュー内のメッセージ、入力欄があるミッションの会話。",
      },
      {
        title: "止まった実行を復旧する",
        body: "通知はアプリを開いている間だけ届きます。",
        alt: "チェックで停止した実行。推奨の Continue、その他の復旧手段、コスト、所要時間、ステップ。",
      },
    ],
    moreTitle: "プロジェクトのほかの部分も",
    more: [
      {
        title: "ボードと rail",
        body: "Desktop 4 · ライブで実装するか、時間と費用に上限を設けてレールで起動します。",
        alt: "Rails タブ：spec を持つ3本の rail と Launch、Cancel ボタン。",
      },
      {
        title: "すべてを検索",
        body: "メニューの 検索 で、ミッション（タイトルとメッセージ）、Spec、ファイル、プロジェクトが、種類別にまとまって見つかります。",
        alt: "ミッションと spec に分類された検索結果。",
      },
      {
        title: "分析",
        body: "分析 には、AI の支出とその推移、トークンが、7 日、30 日、90 日、プロバイダー別に表示されます。",
        alt: "プロジェクト分析：AI の支出、実行数、トークン、1回あたりの平均、失敗率。",
      },
    ],
    tablet:
      "広い画面では、ミッションは会話の隣に一覧を表示し、2 つのミッションを並べて表示します。キーボードがあれば、⌘↵ で送信、Esc で戻る、⌘1–3 でセクションの切り替えができます。",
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
        body: "スマートフォンは、Desktop の MCP サーバーと同じルールに従います。Desktop の 設定 ▸ MCP で、できることを決めます。変更を加える、AI の作業にお金を使う、元に戻せない操作をする、です。オフにした操作は、スマートフォンにもそう表示されます。",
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
