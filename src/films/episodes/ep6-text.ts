import type { FilmText, FilmTexts } from "@/films/script";

const en: FilmText = {
  title: "Companion",
  about: "The same work, from the phone.",
  close: "You left the desk.\nNot the work.",
  leaves: "A quarter to six. Ana closes the door, not the work.",
  same: "Companion is not a copy: the same missions, Specs and rails, on the same computer.",
  question: "One mission is waiting for her. The agent needs to know something only she can decide.",
  reply: "Today's price, and tell the customer",
  answer: "She answers on her way home.",
  intent: "With that, the agent finishes the Intent. She reads its criteria on the phone.",
  save: "She agrees, and saves it.",
  launch: "And launches the Spec, with the project's limits.",
  both: "The computer at the office does the work. The phone only asks it to.",
  ready: "Before dinner, the Spec is delivered and its checks pass.",
  merge: "One last look, and she merges it.",
};

const es: FilmText = {
  title: "Companion",
  about: "El mismo trabajo, desde el móvil.",
  close: "Has dejado el escritorio.\nNo el trabajo.",
  leaves: "Las seis menos cuarto. Ana cierra la puerta, no el trabajo.",
  same: "Companion no es una copia: las mismas misiones, Specs y rails, en el mismo ordenador.",
  question: "Una misión la espera. El agente necesita saber algo que solo ella puede decidir.",
  reply: "El precio de hoy, y avisa al cliente",
  answer: "Ella contesta desde la calle.",
  intent: "Con eso, el agente termina el Intent. Ana lee los criterios en el móvil.",
  save: "Está de acuerdo, y lo guarda.",
  launch: "Y lanza la Spec, con los límites del proyecto.",
  both: "Quien trabaja es el ordenador de la oficina. El móvil solo se lo pide.",
  ready: "Antes de cenar, la Spec está entregada y sus comprobaciones pasan.",
  merge: "Un último vistazo, y la fusiona.",
};

const fr: FilmText = {
  title: "Companion",
  about: "Le même travail, depuis le téléphone.",
  close: "Vous avez quitté le bureau.\nPas le travail.",
  leaves: "Six heures moins le quart. Ana ferme la porte, pas le travail.",
  same: "Companion n’est pas une copie : les mêmes missions, Specs et rails, sur le même ordinateur.",
  question: "Une mission l’attend. L’agent a besoin de savoir une chose qu’elle seule peut décider.",
  reply: "Le prix du jour, et préviens le client",
  answer: "Elle répond en chemin.",
  intent: "Avec cela, l’agent termine l’Intent. Elle lit ses critères sur le téléphone.",
  save: "Elle est d’accord, et l’enregistre.",
  launch: "Et lance la Spec, avec les limites du projet.",
  both: "C’est l’ordinateur du bureau qui travaille. Le téléphone ne fait que demander.",
  ready: "Avant le dîner, la Spec est livrée et ses vérifications passent.",
  merge: "Un dernier coup d’œil, et elle la fusionne.",
};

const de: FilmText = {
  title: "Companion",
  about: "Dieselbe Arbeit, vom Handy aus.",
  close: "Der Schreibtisch ist weit weg.\nDie Arbeit nicht.",
  leaves: "Viertel vor sechs. Ana schließt die Tür ab, nicht die Arbeit.",
  same: "Companion ist keine Kopie: dieselben Missionen, Specs und Rails, auf demselben Computer.",
  question: "Eine Mission wartet auf sie. Der Agent muss etwas wissen, das nur sie entscheiden kann.",
  reply: "Preis von heute, und sag dem Kunden Bescheid",
  answer: "Sie antwortet von unterwegs.",
  intent: "Damit stellt der Agent den Intent fertig. Die Kriterien liest sie auf dem Handy.",
  save: "Sie stimmt zu und speichert ihn.",
  launch: "Und startet die Spec, in den Grenzen des Projekts.",
  both: "Die Arbeit macht der Computer im Büro. Das Handy bittet ihn nur darum.",
  ready: "Vor dem Abendessen ist die Spec geliefert, und ihre Prüfungen sind bestanden.",
  merge: "Ein letzter Blick, und sie mergt.",
};

const pt: FilmText = {
  title: "Companion",
  about: "O mesmo trabalho, a partir do telemóvel.",
  close: "Deixou o escritório.\nNão o trabalho.",
  leaves: "Um quarto para as seis. A Ana fecha a porta, não o trabalho.",
  same: "O Companion não é uma cópia: as mesmas missões, Specs e rails, no mesmo computador.",
  question: "Uma missão espera por ela. O agente precisa de saber algo que só ela pode decidir.",
  reply: "O preço de hoje, e avise o cliente",
  answer: "Ela responde da rua.",
  intent: "Com isso, o agente termina o Intent. Ela lê os critérios no telemóvel.",
  save: "Está de acordo, e guarda-o.",
  launch: "E lança a Spec, com os limites do projeto.",
  both: "Quem trabalha é o computador do escritório. O telemóvel só lho pede.",
  ready: "Antes do jantar, a Spec está entregue e as suas verificações passam.",
  merge: "Uma última vista de olhos, e ela integra-a.",
};

const it: FilmText = {
  title: "Companion",
  about: "Lo stesso lavoro, dal telefono.",
  close: "La scrivania è rimasta là.\nIl lavoro no.",
  leaves: "Le sei meno un quarto. Ana chiude la porta, non il lavoro.",
  same: "Companion non è una copia: le stesse missioni, Spec e rail, sullo stesso computer.",
  question: "Una missione la aspetta. L’agente deve sapere una cosa che può decidere solo lei.",
  reply: "Il prezzo di oggi, e avvisa il cliente",
  answer: "Risponde per strada.",
  intent: "Con questo, l’agente finisce l’Intent. Ana ne legge i criteri sul telefono.",
  save: "È d’accordo, e lo salva.",
  launch: "E lancia la Spec, con i limiti del progetto.",
  both: "A lavorare è il computer dell’ufficio. Il telefono glielo chiede soltanto.",
  ready: "Prima di cena la Spec è consegnata, e i controlli passano.",
  merge: "Un’ultima occhiata, e la unisce.",
};

const zh: FilmText = {
  title: "Companion",
  about: "同一份工作，在手机上继续。",
  close: "你离开的是办公桌。\n不是工作。",
  leaves: "差一刻六点。安娜关上了门，工作没有停。",
  same: "Companion 不是副本：同样的任务、Spec 和 Rail，都在同一台电脑上。",
  question: "有个任务在等她。代理需要知道一件只有她能决定的事。",
  reply: "按今天的价格，并告诉客户",
  answer: "她在路上就回答了。",
  intent: "有了答案，代理写完了 Intent。她在手机上看它的标准。",
  save: "她同意，然后保存。",
  launch: "接着启动 Spec，沿用项目的上限。",
  both: "干活的是办公室里的那台电脑。手机只是向它提出请求。",
  ready: "晚饭之前，Spec 已经交付，检查也通过了。",
  merge: "最后看一眼，她合并了它。",
};

const ja: FilmText = {
  title: "Companion",
  about: "同じ仕事を、スマートフォンから。",
  close: "離れたのは、机だけ。\n仕事からは離れていません。",
  leaves: "5時45分。アナが閉めるのはドアだけ。仕事は続きます。",
  same: "Companion はコピーではありません。同じミッション、同じ Spec、同じレールが、同じコンピューターにあります。",
  question: "アナを待っているミッションがあります。アナにしか決められないことを、エージェントが尋ねています。",
  reply: "現在の価格で。お客様にも知らせて",
  answer: "帰り道で、答えます。",
  intent: "その答えで、エージェントは Intent を書き上げます。アナはスマートフォンで基準を読みます。",
  save: "納得して、保存します。",
  launch: "そして、プロジェクトの上限のまま起動します。",
  both: "作業をするのは、オフィスのコンピューターです。スマートフォンは、頼むだけです。",
  ready: "夕食の前には Spec が納品され、チェックも通っています。",
  merge: "最後にもう一度目を通して、マージします。",
};

export const texts: FilmTexts = { en, es, fr, de, pt, it, zh, ja };
