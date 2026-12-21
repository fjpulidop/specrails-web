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
    caption: "Read-only demo. Pair Desktop to change a Spec’s status, send messages or run actions.",
    screensTitle: "Explore the sample project",
    screensNote: "Real Companion screens, demo data.",
    moments: [
      { title: "Review an Intent", body: "Compare C1 and C2 for #14.", alt: "Review an Intent · Compare C1 and C2 for #14." },
      { title: "Check the connection error", body: "See why the connection failed.", alt: "Check the connection error · See why the connection failed." },
      { title: "Follow a mission", body: "Check progress on #15.", alt: "Follow a mission · Check progress on #15." },
      { title: "Inspect a stopped Spec", body: "See which limit stopped #19.", alt: "Inspect a stopped Spec · See which limit stopped #19." },
    ],
    moreTitle: "The rest of your projects, too",
    more: [
      { title: "Board and rails", body: "Follow the two Specs in Milestone 2.", alt: "Board and rails · Follow the two Specs in Milestone 2." },
      { title: "Side menu", body: "Find projects and recent missions.", alt: "Side menu · Find projects and recent missions." },
      { title: "Analytics", body: "Compare spend and tokens over 30 days.", alt: "Analytics · Compare spend and tokens over 30 days." },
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
    tries: ["Compare C1 and C2 for #14.", "See why the connection failed.", "Check progress on #15.", "See which limit stopped #19."],
  },
  es: {
    hero: "Decide entregas y guía misiones también desde el móvil.",
    discover: "Descubrir Companion",
    caption: "Demo de solo lectura. Vincula Desktop para cambiar el estado de una Spec, enviar mensajes o ejecutar acciones.",
    screensTitle: "Explora el proyecto de ejemplo",
    screensNote: "Pantallas reales de Companion, datos de demo.",
    moments: [
      { title: "Revisa un Intent", body: "Compara C1 y C2 de la Spec 14.", alt: "Revisa un Intent · Compara C1 y C2 de la Spec 14." },
      { title: "Consulta la bandeja", body: "Mira por qué falló la conexión.", alt: "Consulta la bandeja · Mira por qué falló la conexión." },
      { title: "Sigue una misión", body: "Consulta el avance de la Spec 15.", alt: "Sigue una misión · Consulta el avance de la Spec 15." },
      { title: "Revisa una Spec detenida", body: "Mira qué límite detuvo la Spec 19.", alt: "Revisa una Spec detenida · Mira qué límite detuvo la Spec 19." },
    ],
    moreTitle: "Y el resto de tus proyectos",
    more: [
      { title: "Tablero y raíles", body: "Sigue las dos Specs de Milestone 2.", alt: "Tablero y raíles · Sigue las dos Specs de Milestone 2." },
      { title: "Menú lateral", body: "Encuentra proyectos y misiones recientes.", alt: "Menú lateral · Encuentra proyectos y misiones recientes." },
      { title: "Analítica", body: "Compara el gasto y los tokens de 30 días.", alt: "Analítica · Compara el gasto y los tokens de 30 días." },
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
    tries: ["Compara C1 y C2 de la Spec 14.", "Mira por qué falló la conexión.", "Consulta el avance de la Spec 15.", "Mira qué límite detuvo la Spec 19."],
  },
  fr: {
    hero: "Tranchez les livraisons et orientez les missions depuis votre téléphone.",
    discover: "Découvrir Companion",
    caption: "Démo en lecture seule. Associez Desktop pour modifier le statut des Specs, envoyer des messages ou lancer des actions.",
    screensTitle: "Explorez le projet exemple",
    screensNote: "Écrans réels de Companion, données de démo.",
    moments: [
      { title: "Examiner un Intent", body: "Comparez C1 et C2 de la Spec 14.", alt: "Examiner un Intent · Comparez C1 et C2 de la Spec 14." },
      { title: "Consulter la boîte de réception", body: "Voyez pourquoi la connexion a échoué.", alt: "Consulter la boîte de réception · Voyez pourquoi la connexion a échoué." },
      { title: "Suivre une mission", body: "Consultez la progression de la Spec 15.", alt: "Suivre une mission · Consultez la progression de la Spec 15." },
      { title: "Examiner une Spec arrêtée", body: "Voyez quelle limite a arrêté la Spec 19.", alt: "Examiner une Spec arrêtée · Voyez quelle limite a arrêté la Spec 19." },
    ],
    moreTitle: "Et le reste de vos projets",
    more: [
      { title: "Tableau et rails", body: "Suivez les deux Specs de Milestone 2.", alt: "Tableau et rails · Suivez les deux Specs de Milestone 2." },
      { title: "Menu latéral", body: "Retrouvez les projets et missions récentes.", alt: "Menu latéral · Retrouvez les projets et missions récentes." },
      { title: "Analyse", body: "Comparez les dépenses et les tokens sur 30 jours.", alt: "Analyse · Comparez les dépenses et les tokens sur 30 jours." },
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
    tries: ["Comparez C1 et C2 de la Spec 14.", "Voyez pourquoi la connexion a échoué.", "Consultez la progression de la Spec 15.", "Voyez quelle limite a arrêté la Spec 19."],
  },
  de: {
    hero: "Lieferungen entscheiden und Missionen lenken – auch vom Handy.",
    discover: "Companion entdecken",
    caption: "Demo mit Lesezugriff. Kopple Desktop, um den Spec-Status zu ändern, Nachrichten zu senden oder Aktionen auszuführen.",
    screensTitle: "Beispielprojekt erkunden",
    screensNote: "Echte Companion-Bildschirme, Demodaten.",
    moments: [
      { title: "Intent prüfen", body: "Vergleiche C1 und C2 von Spec 14.", alt: "Intent prüfen · Vergleiche C1 und C2 von Spec 14." },
      { title: "Posteingang öffnen", body: "Prüfe, warum die Verbindung abbrach.", alt: "Posteingang öffnen · Prüfe, warum die Verbindung abbrach." },
      { title: "Mission verfolgen", body: "Sieh den Fortschritt von Spec 15.", alt: "Mission verfolgen · Sieh den Fortschritt von Spec 15." },
      { title: "Gestoppte Spec prüfen", body: "Welches Limit stoppte Spec 19?", alt: "Gestoppte Spec prüfen · Welches Limit stoppte Spec 19?" },
    ],
    moreTitle: "Und der Rest deiner Projekte",
    more: [
      { title: "Board und Rails", body: "Verfolge beide Specs in Milestone 2.", alt: "Board und Rails · Verfolge beide Specs in Milestone 2." },
      { title: "Seitenmenü", body: "Finde Projekte und letzte Missionen.", alt: "Seitenmenü · Finde Projekte und letzte Missionen." },
      { title: "Analyse", body: "Vergleiche Kosten und Tokens für 30 Tage.", alt: "Analyse · Vergleiche Kosten und Tokens für 30 Tage." },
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
    tries: ["Vergleiche C1 und C2 von Spec 14.", "Prüfe, warum die Verbindung abbrach.", "Sieh den Fortschritt von Spec 15.", "Welches Limit stoppte Spec 19?"],
  },
  pt: {
    hero: "Decida entregas e conduza missões também pelo celular.",
    discover: "Conhecer o Companion",
    caption: "Demo só de leitura. Emparelhe o Desktop para alterar o estado de uma Spec, enviar mensagens ou executar ações.",
    screensTitle: "Explore o projeto de exemplo",
    screensNote: "Telas reais do Companion, dados de demonstração.",
    moments: [
      { title: "Rever um Intent", body: "Compare C1 e C2 da Spec 14.", alt: "Rever um Intent · Compare C1 e C2 da Spec 14." },
      { title: "Consultar a caixa de entrada", body: "Veja por que a ligação falhou.", alt: "Consultar a caixa de entrada · Veja por que a ligação falhou." },
      { title: "Seguir uma missão", body: "Consulte o progresso da Spec 15.", alt: "Seguir uma missão · Consulte o progresso da Spec 15." },
      { title: "Rever uma Spec parada", body: "Veja que limite parou a Spec 19.", alt: "Rever uma Spec parada · Veja que limite parou a Spec 19." },
    ],
    moreTitle: "E o resto dos seus projetos",
    more: [
      { title: "Quadro e rails", body: "Siga as duas Specs do Milestone 2.", alt: "Quadro e rails · Siga as duas Specs do Milestone 2." },
      { title: "Menu lateral", body: "Encontre projetos e missões recentes.", alt: "Menu lateral · Encontre projetos e missões recentes." },
      { title: "Análise", body: "Compare gastos e tokens de 30 dias.", alt: "Análise · Compare gastos e tokens de 30 dias." },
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
    tries: ["Compare C1 e C2 da Spec 14.", "Veja por que a ligação falhou.", "Consulte o progresso da Spec 15.", "Veja que limite parou a Spec 19."],
  },
  it: {
    hero: "Decidi le consegne e guida le missioni anche dal telefono.",
    discover: "Scopri Companion",
    caption: "Demo in sola lettura. Associa Desktop per cambiare lo stato di una Spec, inviare messaggi o eseguire azioni.",
    screensTitle: "Esplora il progetto di esempio",
    screensNote: "Schermate reali di Companion, dati demo.",
    moments: [
      { title: "Esamina un Intent", body: "Confronta C1 e C2 della Spec 14.", alt: "Esamina un Intent · Confronta C1 e C2 della Spec 14." },
      { title: "Controlla la posta", body: "Scopri perché la connessione è caduta.", alt: "Controlla la posta · Scopri perché la connessione è caduta." },
      { title: "Segui una missione", body: "Controlla i progressi della Spec 15.", alt: "Segui una missione · Controlla i progressi della Spec 15." },
      { title: "Esamina una Spec interrotta", body: "Scopri quale limite ha fermato la Spec 19.", alt: "Esamina una Spec interrotta · Scopri quale limite ha fermato la Spec 19." },
    ],
    moreTitle: "E il resto dei tuoi progetti",
    more: [
      { title: "Bacheca e rail", body: "Segui le due Spec di Milestone 2.", alt: "Bacheca e rail · Segui le due Spec di Milestone 2." },
      { title: "Menu laterale", body: "Trova progetti e missioni recenti.", alt: "Menu laterale · Trova progetti e missioni recenti." },
      { title: "Analisi", body: "Confronta spese e token di 30 giorni.", alt: "Analisi · Confronta spese e token di 30 giorni." },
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
    tries: ["Confronta C1 e C2 della Spec 14.", "Scopri perché la connessione è caduta.", "Controlla i progressi della Spec 15.", "Scopri quale limite ha fermato la Spec 19."],
  },
  zh: {
    hero: "也能用手机审定交付、引导任务。",
    discover: "了解 Companion",
    caption: "演示仅供查看。请配对 Desktop 后再更改 Spec 状态、发送消息或执行操作。",
    screensTitle: "探索示例项目",
    screensNote: "Companion 真实界面，演示数据。",
    moments: [
      { title: "查看 Intent", body: "比较第 14 号 Spec 的 C1 和 C2。", alt: "查看 Intent · 比较第 14 号 Spec 的 C1 和 C2。" },
      { title: "查看收件箱", body: "了解连接失败的原因。", alt: "查看收件箱 · 了解连接失败的原因。" },
      { title: "跟踪任务", body: "查看第 15 号 Spec 的进度。", alt: "跟踪任务 · 查看第 15 号 Spec 的进度。" },
      { title: "查看已停止的 Spec", body: "了解第 19 号 Spec 触发的限制。", alt: "查看已停止的 Spec · 了解第 19 号 Spec 触发的限制。" },
    ],
    moreTitle: "项目的其他部分也在手边",
    more: [
      { title: "看板与轨道", body: "跟踪 Milestone 2 中的两项 Spec。", alt: "看板与轨道 · 跟踪 Milestone 2 中的两项 Spec。" },
      { title: "侧边菜单", body: "查找项目和最近的任务。", alt: "侧边菜单 · 查找项目和最近的任务。" },
      { title: "分析", body: "比较 30 天内的费用和令牌数。", alt: "分析 · 比较 30 天内的费用和令牌数。" },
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
    tries: ["比较第 14 号 Spec 的 C1 和 C2。", "了解连接失败的原因。", "查看第 15 号 Spec 的进度。", "了解第 19 号 Spec 触发的限制。"],
  },
  ja: {
    hero: "デリバリーの判断もミッションの舵取りも、スマートフォンから。",
    discover: "Companion を知る",
    caption: "デモは閲覧専用です。Spec の状態変更、メッセージ送信、操作の実行には Desktop とのペアリングが必要です。",
    screensTitle: "サンプルプロジェクトを確認",
    screensNote: "実際の Companion 画面、デモデータ。",
    moments: [
      { title: "Intent を確認", body: "Spec 14 の C1 と C2 を比較します。", alt: "Intent を確認 · Spec 14 の C1 と C2 を比較します。" },
      { title: "受信箱を確認", body: "接続が切れた原因を確認します。", alt: "受信箱を確認 · 接続が切れた原因を確認します。" },
      { title: "ミッションを追跡", body: "Spec 15 の進捗を確認します。", alt: "ミッションを追跡 · Spec 15 の進捗を確認します。" },
      { title: "停止した Spec を確認", body: "Spec 19 が達した上限を確認します。", alt: "停止した Spec を確認 · Spec 19 が達した上限を確認します。" },
    ],
    moreTitle: "プロジェクトのほかの部分も",
    more: [
      { title: "ボードとレール", body: "Milestone 2 の 2 件の Spec を追跡します。", alt: "ボードとレール · Milestone 2 の 2 件の Spec を追跡します。" },
      { title: "サイドメニュー", body: "プロジェクトや最近のミッションを探します。", alt: "サイドメニュー · プロジェクトや最近のミッションを探します。" },
      { title: "分析", body: "30 日間の費用とトークンを比較します。", alt: "分析 · 30 日間の費用とトークンを比較します。" },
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
    tries: ["Spec 14 の C1 と C2 を比較します。", "接続が切れた原因を確認します。", "Spec 15 の進捗を確認します。", "Spec 19 が達した上限を確認します。"],
  },
};
