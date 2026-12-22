import type { FilmText, FilmTexts } from "@/films/script";

const en: FilmText = {
  title: "Live or on a rail",
  about: "The same agent, the same rules. What changes is whether you are there.",
  close: "Stay, or go.\nThe bar is the same.",
  board: "A saved Spec can be built in two ways.",
  open: "Live, with you there; or on a rail, while you do something else.",
  live: "Live, the agent works in the mission: you see each step, and you can talk to it.",
  talk: "It says what it is doing and why. If it goes the wrong way, tell it.",
  yours: "When every criterion has its proof, it stops and asks. Delivering is your word.",
  other: "The next one she does not need to watch.",
  rules: "Before it leaves, the limits: how long, how much, and what stops it. They come from the project; here you can change them for this one.",
  launch: "And it goes.",
  rail: "On the rail you see how far it is, what it has used, and nothing you have to answer.",
  places: "Rails have places. When they are full, the next one waits its turn.",
  delivered: "It delivers alone, and only if it passes the same checks.",
};

const es: FilmText = {
  title: "En vivo o en un rail",
  about: "El mismo agente, las mismas reglas. Lo que cambia es si tú estás.",
  close: "Quédate, o vete.\nEl listón es el mismo.",
  board: "Una Spec guardada se puede construir de dos maneras.",
  open: "En vivo, contigo delante; o en un rail, mientras haces otra cosa.",
  live: "En vivo, el agente trabaja en la misión: ves cada paso y puedes hablar con él.",
  talk: "Dice qué está haciendo y por qué. Si se desvía, díselo.",
  yours: "Cuando cada criterio tiene su prueba, se para y pregunta. Entregar es cosa tuya.",
  other: "La siguiente no necesita mirarla.",
  rules: "Antes de salir, los límites: cuánto tiempo, cuánto gasto y qué la para. Vienen del proyecto; aquí los puedes cambiar solo para esta.",
  launch: "Y sale.",
  rail: "En el rail ves cuánto lleva y qué ha gastado, y nada que tengas que contestar.",
  places: "Los rails tienen plazas. Si están llenas, la siguiente espera su turno.",
  delivered: "Entrega sola, y solo si pasa las mismas comprobaciones.",
};

const fr: FilmText = {
  title: "En direct ou sur un rail",
  about: "Le même agent, les mêmes règles. Ce qui change, c’est votre présence.",
  close: "Restez, ou partez.\nLa barre est la même.",
  board: "Une Spec enregistrée peut se construire de deux façons.",
  open: "En direct, avec vous ; ou sur un rail, pendant que vous faites autre chose.",
  live: "En direct, l’agent travaille dans la mission : vous voyez chaque étape et pouvez lui parler.",
  talk: "Il dit ce qu’il fait et pourquoi. S’il s’égare, dites-le-lui.",
  yours: "Quand chaque critère a sa preuve, il s’arrête et demande. Livrer, c’est vous qui le décidez.",
  other: "La suivante peut se passer d’elle.",
  rules: "Avant le départ, les limites : le temps, la dépense, et ce qui l’arrête. Elles viennent du projet ; ici, vous pouvez les changer pour celle-ci seulement.",
  launch: "Et elle part.",
  rail: "Sur le rail, vous voyez où elle en est, sa dépense, et rien qui attende une réponse.",
  places: "Les rails ont des places. Quand elles sont prises, la suivante attend son tour.",
  delivered: "Elle se livre seule, et seulement si elle passe les mêmes vérifications.",
};

const de: FilmText = {
  title: "Live oder auf einem Rail",
  about: "Derselbe Agent, dieselben Regeln. Der Unterschied ist, ob du dabei bist.",
  close: "Bleib oder geh.\nDie Messlatte ist dieselbe.",
  board: "Eine gespeicherte Spec lässt sich auf zwei Arten bauen.",
  open: "Live, mit dir dabei; oder auf einem Rail, während du etwas anderes machst.",
  live: "Live arbeitet der Agent in der Mission: Du siehst jeden Schritt und kannst mitreden.",
  talk: "Er sagt, was er tut und warum. Läuft es falsch, sag es ihm.",
  yours: "Hat jedes Kriterium seinen Nachweis, hält er an und fragt. Ob geliefert wird, sagst du.",
  other: "Bei der nächsten muss sie nicht zusehen.",
  rules: "Vor dem Start die Grenzen: wie lange, wie viel Geld und was sie stoppt. Sie kommen vom Projekt; hier änderst du sie nur für diese Spec.",
  launch: "Und los.",
  rail: "Auf dem Rail siehst du, wie weit sie ist und was sie verbraucht hat. Antworten musst du nichts.",
  places: "Rails haben Plätze. Sind sie voll, wartet die nächste, bis sie dran ist.",
  delivered: "Sie liefert allein, und nur, wenn sie dieselben Prüfungen besteht.",
};

const pt: FilmText = {
  title: "Em direto ou num rail",
  about: "O mesmo agente, as mesmas regras. O que muda é a sua presença.",
  close: "Fique, ou vá.\nA fasquia é a mesma.",
  board: "Uma Spec guardada pode ser construída de duas maneiras.",
  open: "Em direto, consigo presente; ou num rail, enquanto faz outra coisa.",
  live: "Em direto, o agente trabalha na missão: pode ver cada passo e falar com ele.",
  talk: "Diz o que está a fazer e porquê. Se se desviar, diga-lhe.",
  yours: "Quando cada critério tem a sua prova, para e pergunta. Entregar é consigo.",
  other: "A próxima, a Ana não precisa de a ver.",
  rules: "Antes de partir, os limites: quanto tempo, quanto dinheiro e o que a para. Vêm do projeto; aqui pode alterá-los só para esta.",
  launch: "E parte.",
  rail: "No rail vê até onde já foi e o que gastou, e nada a que tenha de responder.",
  places: "Os rails têm vagas. Quando estão cheios, a próxima espera a sua vez.",
  delivered: "Entrega sozinha, e só se passar as mesmas verificações.",
};

const it: FilmText = {
  title: "Dal vivo o su un rail",
  about: "Lo stesso agente, le stesse regole. Cambia solo la Sua presenza.",
  close: "Restare, o andare.\nL’asticella è la stessa.",
  board: "Una Spec salvata si può costruire in due modi.",
  open: "Dal vivo, stando lì; o su un rail, mentre si fa altro.",
  live: "Dal vivo, l’agente lavora nella missione: si vede ogni passo, e gli si può parlare.",
  talk: "Dice cosa sta facendo e perché. Se va fuori strada, basta dirglielo.",
  yours: "Quando ogni criterio ha la sua prova, si ferma e chiede. Consegnare lo decide Lei.",
  other: "La prossima può fare a meno di lei.",
  rules: "Prima di partire, i limiti: quanto tempo, quanta spesa e che cosa la ferma. Vengono dal progetto; qui si possono cambiare solo per questa.",
  launch: "E parte.",
  rail: "Sul rail si vede a che punto è e quanto ha speso, e nulla a cui dover rispondere.",
  places: "I rail hanno dei posti. Se sono occupati, la prossima aspetta il suo turno.",
  delivered: "Si consegna da sola, e solo se passa gli stessi controlli.",
};

const zh: FilmText = {
  title: "实时，还是在 Rail 上",
  about: "同一个代理，同样的规则。不同的只是你在不在场。",
  close: "留下也好，离开也好。\n要求始终一样。",
  board: "已保存的 Spec，有两种构建方式。",
  open: "实时构建，你在一旁；或者放到 Rail 上，你去忙别的。",
  live: "实时构建时，代理就在任务里工作：每一步你都看得到，也可以随时跟它说话。",
  talk: "它会说明自己在做什么、为什么这样做。走偏了，就告诉它。",
  yours: "每条标准都有了证明，它就停下来问你。交不交付，由你决定。",
  other: "下一个，她不需要盯着。",
  rules: "出发之前，先看上限：能用多久、能花多少、什么情况下停下。它们来自项目，在这里可以只为这一个修改。",
  launch: "它出发了。",
  rail: "在 Rail 上，你能看到它走到哪里、用了多少，没有什么需要你回答。",
  places: "Rail 的名额有限。满了，下一个就排队等候。",
  delivered: "它会独自交付，但必须先通过同样的检查。",
};

const ja: FilmText = {
  title: "ライブか、レールか",
  about: "同じエージェント、同じルール。違うのは、あなたがそこにいるかどうかです。",
  close: "そばにいても、離れても。\nハードルは変わりません。",
  board: "保存した Spec を実装する方法は、二つあります。",
  open: "ライブで、あなたも一緒に。あるいはレールで、あなたは別のことをしながら。",
  live: "ライブでは、エージェントがミッションの中で作業します。一つひとつの動きが見え、話しかけることもできます。",
  talk: "何をしているのか、なぜそうするのかを伝えてくれます。方向が違えば、そう言ってください。",
  yours: "すべての基準に証明がそろうと、止まって尋ねます。納品を決めるのは、あなたです。",
  other: "次の Spec は、見守る必要がありません。",
  rules: "出発の前に、上限を確かめます。使える時間、使える金額、何があれば止まるのか。プロジェクトの設定ですが、ここでこの Spec だけ変えられます。",
  launch: "そして、出発します。",
  rail: "レールでは、どこまで進み、どれだけ使ったかがわかります。答えることは何もありません。",
  places: "レールには枠があります。いっぱいのときは、次の Spec が順番を待ちます。",
  delivered: "納品も単独で行います。ただし、同じチェックを通ったときだけです。",
};

export const texts: FilmTexts = { en, es, fr, de, pt, it, zh, ja };
