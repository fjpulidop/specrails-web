import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const reference = JSON.parse(readFileSync(new URL('../docs/auditoria/referencia.json', import.meta.url)));
const copy = {
  "en": {
    "core": "Specrails Core 7 is included. It hosts resident Claude Code and Codex sessions, runs Gemini, Kimi and OpenAI-compatible requests in batches, verifies changes, allocates execution slots and inventories rules. Desktop manages Git and delivery.",
    "phone": "Follow missions from your phone with Companion.",
    "limits": "PWA 1.0.1+5 and Desktop 4.0.0 have different command sets. Only use controls supported by both versions and your permissions. Save Specs, manage chains, recover work and merge on Desktop. After reconnecting, check receipt there before resending.",
    "pair": "Use the two QR codes. Only use manual pairing if both devices offer the same procedure.",
    "alerts": "Alerts appear only while the app is open.",
    "install": "For the browser version, install Node.js 20.19+ and Git. Choose a signed-in CLI or an OpenAI-compatible local engine.",
    "scope": "Seeing a request in the inbox does not grant permission to act. Missions and decisions on the phone require access to every project.",
    "attachments": "Attachments do not work with local engines."
  },
  "es": {
    "core": "Specrails Core 7 viene incluido. Mantiene sesiones residentes de Claude Code y Codex, ejecuta por lotes las solicitudes de Gemini, Kimi y servicios compatibles con OpenAI, verifica cambios, asigna turnos de ejecución e inventaría reglas. Desktop gestiona Git y la entrega.",
    "phone": "Sigue tus misiones desde el móvil con Companion.",
    "limits": "La PWA 1.0.1+5 y Desktop 4.0.0 usan catálogos de comandos distintos. Usa solo controles compatibles con ambas versiones y tus permisos. Guarda Specs, gestiona cadenas, recupera el trabajo y fusiona en Desktop. Tras reconectar, comprueba allí la recepción antes de reenviar.",
    "pair": "Usa los dos códigos QR. Empareja a mano solo si ambos equipos ofrecen el mismo procedimiento.",
    "alerts": "Solo hay avisos con la aplicación abierta.",
    "install": "Para la versión de navegador instala Node.js 20.19+ y Git. Elige un CLI con sesión iniciada o un motor local compatible con OpenAI.",
    "scope": "Ver una solicitud en la bandeja no da permiso para resolverla. Las misiones y las decisiones desde el móvil requieren acceso a todos los proyectos.",
    "attachments": "Los adjuntos no funcionan con motores locales."
  },
  "fr": {
    "core": "Specrails Core 7 est inclus. Il maintient les sessions résidentes Claude Code et Codex, traite par lots les requêtes Gemini, Kimi et compatibles OpenAI, vérifie les changements, répartit les créneaux d’exécution et recense les règles. Desktop gère Git et la livraison.",
    "phone": "Suivez vos missions sur mobile avec Companion.",
    "limits": "La PWA 1.0.1+5 et Desktop 4.0.0 ont des commandes différentes. Utilisez celles que vos droits et les deux versions autorisent. Enregistrez les Specs, gérez les chaînes, reprenez le travail et fusionnez sur Desktop. Après reconnexion, vérifiez la réception avant de renvoyer.",
    "pair": "Utilisez les deux codes QR. Ne choisissez le mode manuel que si les deux appareils proposent la même procédure.",
    "alerts": "Les alertes nécessitent que l’application reste ouverte.",
    "install": "Pour la version web, installez Node.js 20.19+ et Git. Choisissez une CLI authentifiée ou un moteur local compatible OpenAI.",
    "scope": "Voir une demande dans la boîte de réception ne donne pas le droit de la traiter. Les missions et les décisions sur mobile exigent l’accès à tous les projets.",
    "attachments": "Les pièces jointes ne fonctionnent pas avec les moteurs locaux."
  },
  "de": {
    "core": "Specrails Core 7 ist enthalten. Es hält Sitzungen für Claude Code und Codex offen, verarbeitet Anfragen für Gemini, Kimi und OpenAI-kompatible Dienste stapelweise, prüft Änderungen, vergibt Ausführungsplätze und erfasst Regeln. Desktop verwaltet Git und die Lieferung.",
    "phone": "Verfolge Missionen mit Companion auf dem Handy.",
    "limits": "PWA 1.0.1+5 und Desktop 4.0.0 haben unterschiedliche Befehle. Nutze nur Funktionen, die beide Versionen und deine Rechte erlauben. Speichere Specs, verwalte Ketten, setze die Arbeit fort und führe Änderungen in Desktop zusammen. Prüfe nach Verbindungsabbrüchen vor erneutem Senden den Empfang.",
    "pair": "Nutze beide QR-Codes. Kopple nur manuell, wenn beide Geräte dasselbe Verfahren anbieten.",
    "alerts": "Benachrichtigungen gibt es nur bei geöffneter App.",
    "install": "Für die Browserversion brauchst du Node.js 20.19+ und Git. Wähle eine angemeldete CLI oder eine OpenAI-kompatible lokale Engine.",
    "scope": "Eine sichtbare Anfrage im Posteingang gibt dir keine Entscheidungsrechte. Missionen und Entscheidungen am Handy erfordern Zugriff auf alle Projekte.",
    "attachments": "Anhänge funktionieren mit lokalen Engines nicht."
  },
  "it": {
    "core": "Specrails Core 7 è incluso. Mantiene sessioni residenti di Claude Code e Codex, elabora in batch richieste Gemini, Kimi e compatibili con OpenAI, verifica le modifiche, assegna slot di esecuzione e censisce le regole. Desktop gestisce Git e la consegna.",
    "phone": "Segui le missioni dal telefono con Companion.",
    "limits": "La PWA 1.0.1+5 e Desktop 4.0.0 hanno comandi diversi. Usa solo quelli consentiti dai tuoi permessi e da entrambe le versioni. Salva le Spec, gestisci le catene, riprendi il lavoro e fai il merge su Desktop. Dopo la riconnessione verifica la ricezione prima di reinviare.",
    "pair": "Usa i due codici QR. Associa manualmente solo se entrambi i dispositivi offrono la stessa procedura.",
    "alerts": "Gli avvisi arrivano solo con l’app aperta.",
    "install": "Per la versione browser installa Node.js 20.19+ e Git. Scegli una CLI autenticata o un motore locale compatibile con OpenAI.",
    "scope": "Vedere una richiesta nella posta in arrivo non autorizza a gestirla. Le missioni e le decisioni da telefono richiedono accesso a tutti i progetti.",
    "attachments": "Gli allegati non funzionano con i motori locali."
  },
  "pt": {
    "core": "O Specrails Core 7 está incluído. Mantém sessões residentes de Claude Code e Codex, processa em lote pedidos de Gemini, Kimi e serviços compatíveis com OpenAI, verifica alterações, distribui vagas de execução e inventaria regras. O Desktop gere o Git e a entrega.",
    "phone": "Acompanhe missões no telemóvel com o Companion.",
    "limits": "A PWA 1.0.1+5 e o Desktop 4.0.0 têm comandos diferentes. Use apenas os permitidos pelas duas versões e pelas suas permissões. Guarde Specs, gira cadeias, retome o trabalho e faça a integração no Desktop. Após voltar a ligar, confirme a receção antes de reenviar.",
    "pair": "Use os dois códigos QR. Emparelhe manualmente apenas se ambos os dispositivos oferecerem o mesmo procedimento.",
    "alerts": "Só há avisos com a aplicação aberta.",
    "install": "Para a versão de navegador instale Node.js 20.19+ e Git. Escolha uma CLI autenticada ou um motor local compatível com OpenAI.",
    "scope": "Ver um pedido na caixa de entrada não dá autorização para o resolver. As missões e as decisões no telemóvel exigem acesso a todos os projetos.",
    "attachments": "Os anexos não funcionam com motores locais."
  },
  "zh": {
    "core": "内置的 Specrails Core 7 维持 Claude Code 和 Codex 的常驻会话，批量处理 Gemini、Kimi 和兼容 OpenAI 的请求，验证更改、分配执行槽位并清点规则。Desktop 管理 Git 和交付。",
    "phone": "用 Companion 在手机上跟进任务。",
    "limits": "PWA 1.0.1+5 和 Desktop 4.0.0 的命令不同。仅使用两个版本都支持且权限允许的功能。请在 Desktop 上保存 Spec、管理链、恢复工作和合并。重新连接后，先确认是否收到再重发。",
    "pair": "使用两个二维码。仅当两台设备提供相同流程时才手动配对。",
    "alerts": "仅在应用打开时收到提醒。",
    "install": "浏览器版需要安装 Node.js 20.19+ 和 Git。可选择已登录的 CLI 或兼容 OpenAI 的本地引擎。",
    "scope": "在收件箱看到请求并不代表有权处理。手机上的任务和决策都需要访问所有项目。",
    "attachments": "附件不适用于本地引擎。"
  },
  "ja": {
    "core": "同梱の Specrails Core 7 は Claude Code と Codex の常駐セッションを維持し、Gemini、Kimi、OpenAI 互換のリクエストをバッチ処理します。変更の検証、実行枠の割り当て、ルールの一覧化も担います。Git と納品は Desktop が管理します。",
    "phone": "Companion でスマートフォンからミッションを確認できます。",
    "limits": "PWA 1.0.1+5 と Desktop 4.0.0 ではコマンドが異なります。両方のバージョンが対応し、権限のある機能だけを使ってください。Spec の保存、チェーンの管理、作業の再開、マージは Desktop で行います。再接続後は受信を確認してから再送してください。",
    "pair": "2 つの QR コードを使います。手動でのペアリングは両方の端末で同じ手順が使える場合に限ります。",
    "alerts": "通知はアプリを開いている間だけ届きます。",
    "install": "ブラウザー版には Node.js 20.19+ と Git をインストールし、ログイン済みの CLI または OpenAI 互換のローカルエンジンを選びます。",
    "scope": "受信箱に依頼が表示されても、対応する権限があるとは限りません。スマートフォンでのミッションと判断には全プロジェクトへのアクセスが必要です。",
    "attachments": "ローカルエンジンでは、添付ファイルは使えません。"
  }
};

// Desktop's guide describes a different mobile contract. Apply the audited edits
// only to the exact release they were written against, even on a later import.
export function webGuide(key, source) {
  const [language, , file] = key.split('/');
  const mobileReferences = ['1-live-or-alone.md', '7-the-inbox.md', '8-glossary.md'];
  const setup = '2-installing-and-first-run.md';
  const mission = '1-first-mission.md';
  const capture = '4-browser-and-capture.md';
  if (!['1-what-is-specrails.md', '4-mobile-companion.md', setup, mission, capture, ...mobileReferences].includes(file)) return source;
  if (createHash('sha256').update(source.trim()).digest('hex') !== reference.desktop[key]) {
    throw new Error(`Review the web adaptation before importing ${key}`);
  }
  const { core, phone, limits, pair, alerts, install, scope, attachments } = copy[language];
  const lines = source.trim().split(/\r?\n/);
  if (file === setup) {
    lines[2] = install;
    lines[8] = '### npm';
    return lines.join('\n') + '\n';
  }
  if (file === mission || file === capture) {
    const index = file === mission ? 19 : 12;
    lines[index] += ' ' + attachments;
    return lines.join('\n') + '\n';
  }
  if (mobileReferences.includes(file)) {
    return source.trimEnd() + `\n\n> [Companion](../integrations/4-mobile-companion.md) · ${alerts} ${limits}\n`;
  }
  if (file === '1-what-is-specrails.md') {
    return source.replace(/^(## .+)\n\n(?=[^\n]*Specrails Core)/m,
      `$1 {#core-is-built-into-desktop}\n\n${core}\n\n`);
  }

  // Line numbers in Desktop 4.0.0 are identical across all eight translations.
  const section = (start, end) => lines.slice(start - 1, end).join('\n');
  return [
    lines[0], phone, limits,
    section(5, 9).replace('specrails.dev/companion-app', '[Companion](https://specrails.dev/companion-app/)'),
    section(11, 17), pair, section(21, 35).trim(),
    // Keep steering and attachments, omit automatic resend after disconnect.
    lines[36].replace(/([.。])[^.。]+。?$/, '$1') + '\n' + lines[37].replace(/[;；]$/, '.') + ' ' + attachments,
    lines[40], section(58, 60), scope, section(62, 82), section(84, 99), '- ' + alerts + '\n' + section(102, 103),
  ].join('\n\n') + '\n';
}
