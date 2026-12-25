import type { FilmText, FilmTexts } from "@/films/script";

const en: FilmText = {
  title: "An ordinary morning",
  about: "An idea at five to nine. By a quarter past ten it is in.",
  close: "She said what she wanted.\nShe was asked before anything that mattered.",
  ask: "Our support team copies the customer list by hand every week. Can we let them export it?",
  idea: "Five to nine. Ana says what she needs, in her own words.",
  intent: "The agent reads the code and answers with an Intent: what will change, and how you will know it is done.",
  agree: "She agrees with the criteria. The one doubt left, she leaves to the agent.",
  save: "A fresh reader looks the Intent over, and it is saved as a Spec.",
  launch: "Today she will not be at the computer. She launches it on a rail.",
  leaves: "And she leaves. The work stays; it is also in her pocket.",
  works: "The agent builds alone, inside the limits she set. Every criterion needs its proof.",
  ready: "Something waits for her: the Spec is delivered, and its checks pass.",
  merge: "She reads what the agent did, and merges it.",
  done: "On the computer it is closed too. Nobody had to be sitting there.",
};

const es: FilmText = {
  title: "Una mañana cualquiera",
  about: "Una idea a las nueve menos cinco. A las diez y cuarto ya está dentro.",
  close: "Dijo lo que quería.\nLe preguntaron antes de cada cosa importante.",
  ask: "El equipo de soporte copia a mano la lista de clientes cada semana. ¿Podemos dejar que la exporten?",
  idea: "Las nueve menos cinco. Ana dice lo que necesita, con sus palabras.",
  intent: "El agente lee el código y contesta con un Intent: qué va a cambiar y cómo sabrás que está hecho.",
  agree: "Está de acuerdo con los criterios. La única duda que queda, se la deja al agente.",
  save: "Un lector nuevo repasa el Intent, y queda guardado como Spec.",
  launch: "Hoy no va a estar delante del ordenador. La lanza en un rail.",
  leaves: "Y se va. El trabajo se queda; también lo lleva en el bolsillo.",
  works: "El agente construye solo, dentro de los límites que ella puso. Cada criterio necesita su prueba.",
  ready: "Algo la espera: la Spec está entregada y sus comprobaciones pasan.",
  merge: "Lee lo que ha hecho el agente, y la fusiona.",
  done: "En el ordenador también está cerrada. Nadie ha tenido que quedarse allí sentado.",
};

const fr: FilmText = {
  title: "Un matin comme les autres",
  about: "Une idée à neuf heures moins cinq. À dix heures et quart, elle est en place.",
  close: "Elle a dit ce qu’elle voulait.\nOn l’a consultée pour tout ce qui comptait.",
  ask: "L’équipe support recopie la liste des clients à la main chaque semaine. On peut leur permettre de l’exporter ?",
  idea: "Neuf heures moins cinq. Ana dit ce qu’il lui faut, avec ses mots.",
  intent: "L’agent lit le code et répond par un Intent : ce qui va changer, et à quoi vous reconnaîtrez que c’est fait.",
  agree: "Les critères lui conviennent. Le seul doute qui reste, elle le laisse à l’agent.",
  save: "Un lecteur neuf relit l’Intent, et le voilà enregistré comme Spec.",
  launch: "Aujourd’hui, elle ne sera pas à l’ordinateur. Elle la lance sur un rail.",
  leaves: "Et elle s’en va. Le travail reste ; elle l’emporte aussi dans sa poche.",
  works: "L’agent construit seul, dans les limites qu’elle a fixées. Chaque critère exige sa preuve.",
  ready: "Quelque chose l’attend : la Spec est livrée, ses vérifications passent.",
  merge: "Elle lit ce que l’agent a fait, et fusionne.",
  done: "Sur l’ordinateur aussi, la Spec est fermée. Personne n’a eu à rester assis devant.",
};

const de: FilmText = {
  title: "Ein ganz normaler Morgen",
  about: "Eine Idee um fünf vor neun. Um Viertel nach zehn ist sie drin.",
  close: "Sie sagte, was sie wollte.\nGefragt wurde sie, bevor es ernst wurde.",
  ask: "Unser Support-Team kopiert jede Woche die Kundenliste von Hand. Können wir ihm einen Export geben?",
  idea: "Fünf vor neun. Ana sagt, was sie braucht, in ihren Worten.",
  intent: "Der Agent liest den Code und antwortet mit einem Intent: was sich ändert und woran du merkst, dass es fertig ist.",
  agree: "Mit den Kriterien ist sie einverstanden. Die letzte offene Frage überlässt sie dem Agenten.",
  save: "Ein neuer Leser geht den Intent durch, dann ist er als Spec gespeichert.",
  launch: "Heute sitzt sie nicht am Computer. Sie startet die Spec auf einem Rail.",
  leaves: "Und sie geht. Die Arbeit bleibt da und steckt trotzdem in ihrer Tasche.",
  works: "Der Agent baut allein, in den Grenzen, die sie gesetzt hat. Jedes Kriterium braucht seinen Nachweis.",
  ready: "Etwas wartet auf sie: Die Spec ist geliefert, und ihre Prüfungen sind bestanden.",
  merge: "Sie liest, was der Agent getan hat, und mergt.",
  done: "Auch am Computer ist die Spec geschlossen. Niemand musste davor sitzen.",
};

const pt: FilmText = {
  title: "Uma manhã como as outras",
  about: "Uma ideia às cinco para as nove. Às dez e um quarto já está lá dentro.",
  close: "Disse o que queria.\nPerguntaram-lhe antes de qualquer coisa importante.",
  ask: "A equipa de suporte copia a lista de clientes à mão todas as semanas. Podemos deixar que a exportem?",
  idea: "Cinco para as nove. A Ana diz do que precisa, por palavras suas.",
  intent: "O agente lê o código e responde com um Intent: o que vai mudar e como saberá que está feito.",
  agree: "Está de acordo com os critérios. A única dúvida que resta, deixa-a ao agente.",
  save: "Um leitor novo revê o Intent, e fica guardado como Spec.",
  launch: "Hoje não vai estar ao computador. Lança-a num rail.",
  leaves: "E vai-se embora. O trabalho fica; também o leva no bolso.",
  works: "O agente constrói sozinho, dentro dos limites que ela definiu. Cada critério precisa da sua prova.",
  ready: "Algo a espera: a Spec está entregue e as suas verificações passam.",
  merge: "A Ana lê o que o agente fez, e integra-a.",
  done: "No computador também está fechada. Ninguém teve de ficar ali sentado.",
};

const it: FilmText = {
  title: "Una mattina qualunque",
  about: "Un’idea alle nove meno cinque. Alle dieci e un quarto è già nel progetto.",
  close: "Ha detto cosa voleva.\nL’hanno consultata prima di ogni cosa importante.",
  ask: "Il team di supporto copia a mano l’elenco dei clienti ogni settimana. Possiamo farglielo esportare?",
  idea: "Le nove meno cinque. Ana dice cosa le serve, con parole sue.",
  intent: "L’agente legge il codice e risponde con un Intent: cosa cambierà, e come saprai che è fatto.",
  agree: "È d’accordo con i criteri. L’unico dubbio rimasto lo lascia all’agente.",
  save: "Un lettore nuovo rilegge l’Intent, che viene salvato come Spec.",
  launch: "Oggi non starà davanti al computer. La lancia su un rail.",
  leaves: "E se ne va. Il lavoro resta; se lo porta anche in tasca.",
  works: "L’agente costruisce da solo, entro i limiti che ha messo lei. Ogni criterio vuole la sua prova.",
  ready: "Qualcosa la aspetta: la Spec è consegnata, e i suoi controlli passano.",
  merge: "Legge che cosa ha fatto l’agente, e la unisce.",
  done: "Anche sul computer è chiusa. Nessuno è dovuto restare lì seduto.",
};

const zh: FilmText = {
  title: "平常的一个上午",
  about: "差五分九点，有了一个想法。十点一刻，已经合并了。",
  close: "她说出了自己想要的。\n要紧的事，都先问过她。",
  ask: "我们的客服团队每周都要手动抄一遍客户列表。能让他们直接导出吗？",
  idea: "差五分九点。安娜用自己的话，说出她需要什么。",
  intent: "代理读过代码，用一个 Intent 来回答：要改什么，以及怎样才知道已经完成。",
  agree: "这些标准她都同意。剩下的一个疑问，她交给代理。",
  save: "一位新读者看过一遍，Intent 就保存为 Spec。",
  launch: "今天她不会守在电脑前。她在 Rail 上启动它。",
  leaves: "然后她出门了。工作留在这里，也在她的口袋里。",
  works: "代理独自构建，不超出她设定的上限。每条标准都要有证明。",
  ready: "有件事在等她：Spec 已经交付，检查也通过了。",
  merge: "她看过代理做了什么，然后合并。",
  done: "在电脑上，这个 Spec 也已经关闭。没有人需要一直坐在那里。",
};

/** `\u2060` holds together a word that the browser takes for two when it breaks the line. */
const ja: FilmText = {
  title: "いつもの朝",
  about: "9時5分前に浮かんだアイデア。10時過ぎには、もう取り込まれています。",
  close: "望みを伝えました。\n大事なことは、必ず先に聞かれました。",
  ask: "サポートチームが毎週、顧客一覧を手作業で写しています。エクスポートできるようにしたいです。",
  idea: "9時5分前。アナは必要なことを、自分の言葉で話します。",
  intent: "エージェントはコードを読み、Intent で答えます。何が変わるのか、何をもって完了とするのか。",
  agree: "基準には納得しました。残った疑問は一つ。それはエージェントに任せます。",
  save: "初見の読み手が Intent に目を通し、Spec と\u2060して保存されます。",
  launch: "今日はコンピューターの前にいられません。レールで起動します。",
  leaves: "そして出かけます。仕事はここに残り、ポケットの中にもあります。",
  works: "エージェントは、アナが決めた上限の中で、単独で実装します。どの基準にも証明が必要です。",
  ready: "アナを待っているものがあります。Spec は納品済みで、チェックも通っています。",
  merge: "エージェントが何をしたのかを読んで、マージします。",
  done: "コンピューターのほうでも、クローズ済みです。誰も座って待つ必要はありませんでした。",
};

export const texts: FilmTexts = { en, es, fr, de, pt, it, zh, ja };
