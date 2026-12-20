import type { LanguageId } from "@/lib/i18n";

export interface DownloadCopy {
  title: string; intro: string; platforms: string; architecture: string;
  macHint: string; x64Hint: string; armHint: string;
  loading: string; error: string; missing: string; download: string;
  viewReleases: string; allReleases: string; version: string; released: string;
  size: string; file: string; checksum: string; checksumHint: string; details: string;
  releaseNotes: string; learnTitle: string; learnBody: string; source: string;
  sourceBody: string; support: string; supportBody: string; back: string;
  included: string;
}

export const DOWNLOAD_COPY: Record<LanguageId, DownloadCopy> = {
  en: {
    title: "Download Specrails", intro: "Your missions, specs and development tools in one desktop workspace. Choose the installer for your computer.",
    platforms: "Choose your platform", architecture: "Check your computer’s processor before downloading. Browser detection cannot reliably distinguish every architecture.",
    macHint: "For Macs with an Apple M-series chip.", x64Hint: "For 64-bit Windows PCs with an Intel or AMD processor.", armHint: "For Windows PCs with an ARM64 processor, such as Snapdragon.",
    loading: "Checking available installers…", error: "We couldn’t load the release details. You can still check the published versions on GitHub.", missing: "This release does not list a valid installer for this platform. Check the published versions for availability.",
    download: "Download", viewReleases: "Check published versions", allReleases: "All releases", version: "Version", released: "Published", size: "Size", file: "File", checksum: "SHA-256 checksum", checksumHint: "Compare this checksum with the downloaded file to check its integrity.", details: "File details", releaseNotes: "Release notes",
    learnTitle: "Get your first project ready", learnBody: "Set up your provider, add a project and start a mission. The guide covers installation and your first workflow.", source: "Explore the source", sourceBody: "Read the code, report an issue or contribute to Specrails on GitHub.", support: "Support on Ko-fi", supportBody: "If Specrails helps your work, you can support its development.", back: "Back to home",
    included: "The installer includes everything Specrails needs, including Specrails Core. You don’t install Core separately. Specrails Core 7 is included. It hosts resident Claude Code and Codex sessions, runs Gemini, Kimi and OpenAI-compatible requests in batches, verifies changes, allocates execution slots and inventories rules. Desktop manages Git and delivery. Specrails works with the AI you already have: a coding CLI signed in on your computer (Claude Code, Codex, Gemini or Kimi), or a model you run yourself. Your provider account and its billing stay yours.",
  },
  es: {
    title: "Descarga Specrails", intro: "Tus misiones, specs y herramientas de desarrollo en un mismo espacio de escritorio. Elige el instalador para tu ordenador.",
    platforms: "Elige tu plataforma", architecture: "Comprueba el procesador de tu ordenador antes de descargar. El navegador no puede distinguir todas las arquitecturas con fiabilidad.",
    macHint: "Para Mac con un chip de la serie M de Apple.", x64Hint: "Para PC Windows de 64 bits con procesador Intel o AMD.", armHint: "Para PC Windows con procesador ARM64, como Snapdragon.",
    loading: "Consultando los instaladores disponibles…", error: "No pudimos cargar los detalles de la versión. Puedes consultar las versiones publicadas en GitHub.", missing: "Esta versión no incluye un instalador válido para esta plataforma. Consulta las versiones publicadas para comprobar su disponibilidad.",
    download: "Descargar", viewReleases: "Consultar versiones publicadas", allReleases: "Todas las versiones", version: "Versión", released: "Publicada", size: "Tamaño", file: "Archivo", checksum: "Suma de comprobación SHA-256", checksumHint: "Compara esta suma con la del archivo descargado para comprobar su integridad.", details: "Detalles del archivo", releaseNotes: "Notas de la versión",
    learnTitle: "Prepara tu primer proyecto", learnBody: "Configura tu proveedor, añade un proyecto y empieza una misión. La guía explica la instalación y tu primer flujo de trabajo.", source: "Explorar el código", sourceBody: "Lee el código, comunica un problema o contribuye a Specrails en GitHub.", support: "Apoyar en Ko-fi", supportBody: "Si Specrails te ayuda en tu trabajo, puedes apoyar su desarrollo.", back: "Volver al inicio",
    included: "Specrails Core 7 viene incluido. Mantiene sesiones residentes de Claude Code y Codex, ejecuta por lotes las solicitudes de Gemini, Kimi y servicios compatibles con OpenAI, verifica cambios, asigna turnos de ejecución e inventaría reglas. Desktop gestiona Git y la entrega. Specrails funciona con la IA que ya tienes: un CLI de programación con la sesión iniciada en tu ordenador (Claude Code, Codex, Gemini o Kimi), o un modelo que ejecutas tú mismo. Tu cuenta del proveedor y su facturación siguen siendo tuyas.",
  },
  fr: {
    title: "Télécharger Specrails", intro: "Vos missions, specs et outils de développement dans un même espace de travail. Choisissez l’installateur adapté à votre ordinateur.",
    platforms: "Choisissez votre plateforme", architecture: "Vérifiez le processeur de votre ordinateur avant le téléchargement. Le navigateur ne distingue pas toutes les architectures de façon fiable.",
    macHint: "Pour les Mac équipés d’une puce Apple de série M.", x64Hint: "Pour les PC Windows 64 bits avec processeur Intel ou AMD.", armHint: "Pour les PC Windows avec processeur ARM64, comme Snapdragon.",
    loading: "Recherche des installateurs disponibles…", error: "Impossible de charger les détails de la version. Les versions publiées restent accessibles sur GitHub.", missing: "Cette version ne propose pas d’installateur valide pour cette plateforme. Consultez les versions publiées pour vérifier la disponibilité.",
    download: "Télécharger", viewReleases: "Voir les versions publiées", allReleases: "Toutes les versions", version: "Version", released: "Publication", size: "Taille", file: "Fichier", checksum: "Empreinte SHA-256", checksumHint: "Comparez cette empreinte à celle du fichier téléchargé pour vérifier son intégrité.", details: "Détails du fichier", releaseNotes: "Notes de version",
    learnTitle: "Préparez votre premier projet", learnBody: "Configurez votre fournisseur, ajoutez un projet et lancez une mission. Le guide couvre l’installation et votre premier workflow.", source: "Explorer le code source", sourceBody: "Lisez le code, signalez un problème ou contribuez à Specrails sur GitHub.", support: "Soutenir sur Ko-fi", supportBody: "Si Specrails vous aide dans votre travail, vous pouvez soutenir son développement.", back: "Retour à l’accueil",
    included: "Specrails Core 7 est inclus. Il maintient les sessions résidentes Claude Code et Codex, traite par lots les requêtes Gemini, Kimi et compatibles OpenAI, vérifie les changements, répartit les créneaux d’exécution et recense les règles. Desktop gère Git et la livraison. Specrails fonctionne avec l'IA que vous avez déjà : une CLI de code connectée sur votre ordinateur (Claude Code, Codex, Gemini ou Kimi), ou un modèle que vous faites tourner vous-même. Votre compte chez le fournisseur et sa facturation restent les vôtres.",
  },
  de: {
    title: "Specrails herunterladen", intro: "Missionen, Specs und Entwicklungswerkzeuge in einem Desktop-Arbeitsbereich. Wählen Sie das Installationspaket für Ihren Computer.",
    platforms: "Plattform auswählen", architecture: "Prüfen Sie vor dem Download den Prozessor Ihres Computers. Der Browser kann nicht jede Architektur zuverlässig erkennen.",
    macHint: "Für Macs mit einem Chip der Apple-M-Serie.", x64Hint: "Für 64-Bit-Windows-PCs mit Intel- oder AMD-Prozessor.", armHint: "Für Windows-PCs mit ARM64-Prozessor, etwa Snapdragon.",
    loading: "Verfügbare Installationspakete werden geprüft…", error: "Die Versionsdetails konnten nicht geladen werden. Veröffentlichte Versionen finden Sie weiterhin auf GitHub.", missing: "Für diese Plattform enthält die Version kein gültiges Installationspaket. Prüfen Sie die verfügbaren Veröffentlichungen.",
    download: "Herunterladen", viewReleases: "Veröffentlichte Versionen prüfen", allReleases: "Alle Versionen", version: "Version", released: "Veröffentlicht", size: "Größe", file: "Datei", checksum: "SHA-256-Prüfsumme", checksumHint: "Vergleichen Sie diese Prüfsumme mit der heruntergeladenen Datei, um ihre Integrität zu prüfen.", details: "Dateidetails", releaseNotes: "Versionshinweise",
    learnTitle: "Das erste Projekt vorbereiten", learnBody: "Richten Sie Ihren Anbieter ein, fügen Sie ein Projekt hinzu und starten Sie eine Mission. Der Leitfaden erklärt die Installation und den ersten Workflow.", source: "Quellcode ansehen", sourceBody: "Lesen Sie den Code, melden Sie ein Problem oder tragen Sie auf GitHub zu Specrails bei.", support: "Auf Ko-fi unterstützen", supportBody: "Wenn Specrails Ihre Arbeit erleichtert, können Sie die Entwicklung unterstützen.", back: "Zur Startseite",
    included: "Specrails Core 7 ist enthalten. Es hält Sitzungen für Claude Code und Codex offen, verarbeitet Anfragen für Gemini, Kimi und OpenAI-kompatible Dienste stapelweise, prüft Änderungen, vergibt Ausführungsplätze und erfasst Regeln. Desktop verwaltet Git und die Lieferung. Specrails arbeitet mit der KI, die du schon hast: einer Coding-CLI, die auf deinem Computer angemeldet ist (Claude Code, Codex, Gemini oder Kimi), oder einem Modell, das du selbst betreibst. Dein Konto beim Anbieter und seine Abrechnung bleiben deine.",
  },
  pt: {
    title: "Baixar Specrails", intro: "Suas missões, specs e ferramentas de desenvolvimento em um só espaço de trabalho. Escolha o instalador para seu computador.",
    platforms: "Escolha sua plataforma", architecture: "Confira o processador do computador antes de baixar. O navegador não distingue todas as arquiteturas com segurança.",
    macHint: "Para Macs com chip Apple da série M.", x64Hint: "Para PCs Windows de 64 bits com processador Intel ou AMD.", armHint: "Para PCs Windows com processador ARM64, como Snapdragon.",
    loading: "Consultando os instaladores disponíveis…", error: "Não foi possível carregar os detalhes da versão. Você ainda pode consultar as versões publicadas no GitHub.", missing: "Esta versão não lista um instalador válido para esta plataforma. Consulte as versões publicadas para verificar a disponibilidade.",
    download: "Baixar", viewReleases: "Consultar versões publicadas", allReleases: "Todas as versões", version: "Versão", released: "Publicada", size: "Tamanho", file: "Arquivo", checksum: "Soma de verificação SHA-256", checksumHint: "Compare esta soma com a do arquivo baixado para verificar sua integridade.", details: "Detalhes do arquivo", releaseNotes: "Notas da versão",
    learnTitle: "Prepare seu primeiro projeto", learnBody: "Configure seu provedor, adicione um projeto e inicie uma missão. O guia explica a instalação e seu primeiro fluxo de trabalho.", source: "Explorar o código", sourceBody: "Leia o código, relate um problema ou contribua com o Specrails no GitHub.", support: "Apoiar no Ko-fi", supportBody: "Se o Specrails ajuda no seu trabalho, você pode apoiar seu desenvolvimento.", back: "Voltar ao início",
    included: "O Specrails Core 7 está incluído. Mantém sessões residentes de Claude Code e Codex, processa em lote pedidos de Gemini, Kimi e serviços compatíveis com OpenAI, verifica alterações, distribui vagas de execução e inventaria regras. O Desktop gere o Git e a entrega. O Specrails funciona com a IA que já tem: uma CLI de programação com sessão iniciada no seu computador (Claude Code, Codex, Gemini ou Kimi), ou um modelo que você mesmo execute. A sua conta no fornecedor e a respetiva faturação continuam a ser suas.",
  },
  it: {
    title: "Scarica Specrails", intro: "Missioni, specs e strumenti di sviluppo in un unico spazio di lavoro desktop. Scegli il programma di installazione per il tuo computer.",
    platforms: "Scegli la piattaforma", architecture: "Controlla il processore del computer prima di scaricare. Il browser non distingue tutte le architetture in modo affidabile.",
    macHint: "Per Mac con chip Apple della serie M.", x64Hint: "Per PC Windows a 64 bit con processore Intel o AMD.", armHint: "Per PC Windows con processore ARM64, come Snapdragon.",
    loading: "Verifica dei programmi di installazione disponibili…", error: "Non è stato possibile caricare i dettagli della versione. Puoi comunque consultare le versioni pubblicate su GitHub.", missing: "Questa versione non include un programma di installazione valido per questa piattaforma. Controlla le versioni pubblicate per verificarne la disponibilità.",
    download: "Scarica", viewReleases: "Consulta le versioni pubblicate", allReleases: "Tutte le versioni", version: "Versione", released: "Pubblicata", size: "Dimensione", file: "File", checksum: "Checksum SHA-256", checksumHint: "Confronta questo checksum con quello del file scaricato per verificarne l’integrità.", details: "Dettagli del file", releaseNotes: "Note di versione",
    learnTitle: "Prepara il tuo primo progetto", learnBody: "Configura il provider, aggiungi un progetto e avvia una missione. La guida spiega l’installazione e il primo flusso di lavoro.", source: "Esplora il codice", sourceBody: "Leggi il codice, segnala un problema o contribuisci a Specrails su GitHub.", support: "Sostieni su Ko-fi", supportBody: "Se Specrails ti aiuta nel lavoro, puoi sostenerne lo sviluppo.", back: "Torna alla home",
    included: "Specrails Core 7 è incluso. Mantiene sessioni residenti di Claude Code e Codex, elabora in batch richieste Gemini, Kimi e compatibili con OpenAI, verifica le modifiche, assegna slot di esecuzione e censisce le regole. Desktop gestisce Git e la consegna. Specrails funziona con l’IA che hai già: una CLI di programmazione con accesso effettuato sul tuo computer (Claude Code, Codex, Gemini o Kimi), oppure un modello che esegui tu. L’account del provider e la sua fatturazione restano tuoi.",
  },
  zh: {
    title: "下载 Specrails", intro: "在同一个桌面工作空间中管理任务、specs 和开发工具。请选择适合您电脑的安装程序。",
    platforms: "选择平台", architecture: "下载前请确认电脑的处理器类型。浏览器无法可靠地识别所有架构。",
    macHint: "适用于搭载 Apple M 系列芯片的 Mac。", x64Hint: "适用于搭载 Intel 或 AMD 处理器的 64 位 Windows 电脑。", armHint: "适用于搭载 ARM64 处理器（如 Snapdragon）的 Windows 电脑。",
    loading: "正在查询可用的安装程序…", error: "无法加载版本详情。您仍可在 GitHub 上查看已发布的版本。", missing: "此版本未列出适用于该平台的有效安装程序。请查看已发布的版本，确认是否可用。",
    download: "下载", viewReleases: "查看已发布版本", allReleases: "所有版本", version: "版本", released: "发布日期", size: "大小", file: "文件", checksum: "SHA-256 校验和", checksumHint: "将此校验和与下载文件的校验和进行比较，以检查文件完整性。", details: "文件详情", releaseNotes: "版本说明",
    learnTitle: "准备您的第一个项目", learnBody: "配置提供商、添加项目并开始任务。指南介绍了安装过程和第一个工作流程。", source: "浏览源代码", sourceBody: "在 GitHub 上阅读代码、报告问题或为 Specrails 做贡献。", support: "在 Ko-fi 上支持", supportBody: "如果 Specrails 对您的工作有帮助，欢迎支持它的开发。", back: "返回首页",
    included: "内置的 Specrails Core 7 维持 Claude Code 和 Codex 的常驻会话，批量处理 Gemini、Kimi 和兼容 OpenAI 的请求，验证更改、分配执行槽位并清点规则。Desktop 管理 Git 和交付。 Specrails 使用你已经拥有的 AI：在你电脑上登录的编码 CLI（Claude Code、Codex、Gemini 或 Kimi），或者你自己运行的模型。你的提供商账户及其账单仍然归你所有。",
  },
  ja: {
    title: "Specrails をダウンロード", intro: "ミッション、specs、開発ツールをひとつのデスクトップワークスペースに。お使いのコンピューターに合うインストーラーを選んでください。",
    platforms: "プラットフォームを選択", architecture: "ダウンロード前にプロセッサーを確認してください。ブラウザーではすべてのアーキテクチャを正確に判別できません。",
    macHint: "Apple Mシリーズのチップを搭載したMac用。", x64Hint: "IntelまたはAMDプロセッサー搭載の64ビットWindows PC用。", armHint: "SnapdragonなどのARM64プロセッサー搭載Windows PC用。",
    loading: "利用可能なインストーラーを確認中…", error: "リリースの詳細を読み込めませんでした。公開済みのバージョンはGitHubで確認できます。", missing: "このリリースには、このプラットフォーム用の有効なインストーラーがありません。公開済みのバージョンで提供状況を確認してください。",
    download: "ダウンロード", viewReleases: "公開済みバージョンを確認", allReleases: "すべてのリリース", version: "バージョン", released: "公開日", size: "サイズ", file: "ファイル", checksum: "SHA-256チェックサム", checksumHint: "ダウンロードしたファイルのチェックサムと比較して、整合性を確認できます。", details: "ファイルの詳細", releaseNotes: "リリースノート",
    learnTitle: "最初のプロジェクトを準備", learnBody: "プロバイダーを設定し、プロジェクトを追加してミッションを始めましょう。ガイドではインストールと最初のワークフローを説明します。", source: "ソースコードを見る", sourceBody: "GitHubでコードを読み、問題を報告し、Specrailsに貢献できます。", support: "Ko-fiで支援", supportBody: "Specrailsが仕事に役立つ場合は、開発をご支援いただけます。", back: "ホームに戻る",
    included: "同梱の Specrails Core 7 は Claude Code と Codex の常駐セッションを維持し、Gemini、Kimi、OpenAI 互換のリクエストをバッチ処理します。変更の検証、実行枠の割り当て、ルールの一覧化も担います。Git と納品は Desktop が管理します。 Specrails は、すでにお使いの AI で動きます。コンピューターでサインイン済みのコーディング CLI（Claude Code、Codex、Gemini、Kimi）、または自分で動かすモデルです。プロバイダーのアカウントと請求は、あなたのものです。",
  },
};
