import type { LanguageId } from "@/lib/i18n";

/**
 * Landing copy around the interactive Companion replica. The replica itself
 * stays in English, like the real app's default catalog.
 */
export interface CompanionDemoCopy {
  /** Heading above the list of things you can do from the phone. */
  bulletsTitle: string;
  bullets: [string, string, string, string];
  /** Caption under the phone. */
  tryIt: string;
  /** Status while the scripted tour plays. */
  auto: string;
  /** Status once the visitor has taken over (or with reduced motion). */
  manual: string;
  replay: string;
  /** Accessible name of the phone replica. */
  phoneLabel: string;
}

export const COMPANION_DEMO_COPY: Record<LanguageId, CompanionDemoCopy> = {
  en: {
    bulletsTitle: "From your phone",
    bullets: [
      "Get a notification the moment an agent needs you",
      "Answer its question in a tap and the run resumes",
      "Steer a running mission or queue the next turn",
      "Create a draft PR when a review is ready",
    ],
    tryIt: "A working replica of the app. Tap anything to take over.",
    auto: "Guided tour playing",
    manual: "You're in control",
    replay: "Replay tour",
    phoneLabel: "Interactive replica of Specrails Companion",
  },
  es: {
    bulletsTitle: "Desde el móvil",
    bullets: [
      "Recibe un aviso en cuanto un agente te necesite",
      "Responde a su pregunta con un toque y la ejecución continúa",
      "Redirige una misión en marcha o encola el siguiente turno",
      "Crea un PR en borrador cuando una revisión esté lista",
    ],
    tryIt: "Una réplica funcional de la app. Toca cualquier cosa para tomar el control.",
    auto: "Recorrido guiado en marcha",
    manual: "Tienes el control",
    replay: "Repetir recorrido",
    phoneLabel: "Réplica interactiva de Specrails Companion",
  },
  fr: {
    bulletsTitle: "Depuis votre mobile",
    bullets: [
      "Recevez une notification dès qu'un agent a besoin de vous",
      "Répondez à sa question d'un geste et l'exécution reprend",
      "Réorientez une mission en cours ou mettez le prochain tour en file",
      "Créez une PR en brouillon dès qu'une revue est prête",
    ],
    tryIt: "Une réplique fonctionnelle de l'app. Touchez n'importe quel élément pour prendre la main.",
    auto: "Visite guidée en cours",
    manual: "Vous avez la main",
    replay: "Rejouer la visite",
    phoneLabel: "Réplique interactive de Specrails Companion",
  },
  de: {
    bulletsTitle: "Vom Handy aus",
    bullets: [
      "Werde benachrichtigt, sobald ein Agent dich braucht",
      "Beantworte seine Frage mit einem Tipp – der Lauf geht weiter",
      "Lenke eine laufende Mission um oder reihe den nächsten Schritt ein",
      "Erstelle einen Draft-PR, sobald ein Review bereit ist",
    ],
    tryIt: "Eine funktionierende Nachbildung der App. Tippe auf irgendetwas, um zu übernehmen.",
    auto: "Geführte Tour läuft",
    manual: "Du hast die Kontrolle",
    replay: "Tour wiederholen",
    phoneLabel: "Interaktive Nachbildung von Specrails Companion",
  },
  pt: {
    bulletsTitle: "A partir do telemóvel",
    bullets: [
      "Recebe um aviso assim que um agente precisar de ti",
      "Responde à pergunta com um toque e a execução continua",
      "Redireciona uma missão em curso ou põe o próximo turno na fila",
      "Cria um PR em rascunho quando uma revisão estiver pronta",
    ],
    tryIt: "Uma réplica funcional da app. Toca em qualquer coisa para assumir o controlo.",
    auto: "Visita guiada a decorrer",
    manual: "Tens o controlo",
    replay: "Repetir visita",
    phoneLabel: "Réplica interativa do Specrails Companion",
  },
  it: {
    bulletsTitle: "Dal telefono",
    bullets: [
      "Ricevi una notifica appena un agente ha bisogno di te",
      "Rispondi alla sua domanda con un tocco e l'esecuzione riprende",
      "Correggi la rotta di una missione in corso o metti in coda il turno successivo",
      "Crea una PR in bozza quando una revisione è pronta",
    ],
    tryIt: "Una replica funzionante dell'app. Tocca qualsiasi elemento per prendere il controllo.",
    auto: "Tour guidato in corso",
    manual: "Hai il controllo",
    replay: "Rivedi il tour",
    phoneLabel: "Replica interattiva di Specrails Companion",
  },
  zh: {
    bulletsTitle: "在手机上",
    bullets: [
      "智能体需要你时立即收到通知",
      "轻点即可回答问题，运行随即继续",
      "引导正在进行的任务，或将下一轮加入队列",
      "评审就绪后创建草稿 PR",
    ],
    tryIt: "这是可以实际操作的应用复刻。点按任意元素即可接管。",
    auto: "导览播放中",
    manual: "由你掌控",
    replay: "重新播放导览",
    phoneLabel: "Specrails Companion 交互式复刻",
  },
  ja: {
    bulletsTitle: "スマートフォンから",
    bullets: [
      "エージェントが判断を求めたらすぐに通知",
      "質問にタップで答えると実行が再開",
      "実行中のミッションを軌道修正、または次のターンをキューに追加",
      "レビューの準備ができたらドラフト PR を作成",
    ],
    tryIt: "実際に操作できるアプリのレプリカです。どこかをタップすると操作を引き継げます。",
    auto: "ガイドツアー再生中",
    manual: "操作中",
    replay: "ツアーをもう一度",
    phoneLabel: "Specrails Companion のインタラクティブなレプリカ",
  },
};
