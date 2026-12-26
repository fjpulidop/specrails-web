import type { FilmText, FilmTexts } from "@/films/script";

const en: FilmText = {
  title: "When something stops",
  about: "An agent that stops and says why is worth more than one that guesses.",
  close: "It did not guess.\nIt asked.",
  stopped: "On the rails, one Spec has stopped.",
  inbox: "Whatever waits for you is in one place.",
  open: "Each one says what it needs from you.",
  why: "Here, a key only you can create. The agent wrote what it could, and stopped.",
  rules: "Those are the rules of the Spec: what only a person can give, how long, how much, and how many times the agent may try the same thing.",
  resume: "Ana creates the key and takes the Spec up again, live.",
  kept: "It goes on where it was: same branch, same decisions, nothing done twice.",
  ready: "And it ends like any other, with its proof.",
};

const es: FilmText = {
  title: "Cuando algo se para",
  about: "Un agente que se para, y dice por qué, vale más que uno que adivina.",
  close: "No ha adivinado.\nHa preguntado.",
  stopped: "En los rails, una Spec se ha parado.",
  inbox: "Todo lo que te espera está en un solo sitio.",
  open: "Cada cosa dice qué necesita de ti.",
  why: "Aquí, una clave que solo puedes crear tú. El agente ha escrito lo que podía, y se ha parado.",
  rules: "Son las reglas de la Spec: lo que solo puede dar una persona, cuánto tiempo, cuánto gasto y cuántas veces puede el agente intentar lo mismo.",
  resume: "Ana crea la clave y retoma la Spec, en vivo.",
  kept: "La Spec sigue donde estaba: la misma rama, las mismas decisiones, nada hecho dos veces.",
  ready: "Y termina como cualquier otra, con sus pruebas.",
};

const fr: FilmText = {
  title: "Quand quelque chose s’arrête",
  about: "Un agent qui s’arrête et dit pourquoi vaut mieux qu’un agent qui devine.",
  close: "Il n’a pas deviné.\nIl a demandé.",
  stopped: "Sur les rails, une Spec s’est arrêtée.",
  inbox: "Tout ce qui vous attend est au même endroit.",
  open: "Chaque chose dit ce qu’elle attend de vous.",
  why: "Ici, une clé que vous seul pouvez créer. L’agent a écrit ce qu’il pouvait, puis s’est arrêté.",
  rules: "Ce sont les règles de la Spec : ce que seule une personne peut donner, le temps, la dépense, et combien de fois l’agent peut tenter la même chose.",
  resume: "Ana crée la clé et reprend la Spec, en direct.",
  kept: "La Spec continue là où elle en était : même branche, mêmes décisions, rien de refait.",
  ready: "Et elle se termine comme les autres, avec ses preuves.",
};

const de: FilmText = {
  title: "Wenn etwas stoppt",
  about: "Ein Agent, der anhält und sagt, warum, ist mehr wert als einer, der rät.",
  close: "Er hat nicht geraten.\nEr hat gefragt.",
  stopped: "Auf den Rails hat eine Spec gestoppt.",
  inbox: "Alles, was auf dich wartet, ist an einem Ort.",
  open: "Bei jeder Sache steht, was sie von dir braucht.",
  why: "Hier ein Schlüssel, den nur du erstellen kannst. Der Agent hat geschrieben, was ging, und angehalten.",
  rules: "Das sind die Regeln der Spec: was nur ein Mensch geben kann, wie lange, wie viel Geld und wie oft der Agent dasselbe versuchen darf.",
  resume: "Ana erstellt den Schlüssel und macht live weiter.",
  kept: "Es geht weiter, wo es stand: derselbe Branch, dieselben Entscheidungen, nichts doppelt.",
  ready: "Und die Spec endet wie jede andere, mit ihren Nachweisen.",
};

const pt: FilmText = {
  title: "Quando algo fica parado",
  about: "Um agente que para e diz porquê vale mais do que um que adivinha.",
  close: "Não adivinhou.\nPerguntou.",
  stopped: "Nos rails, uma Spec parou.",
  inbox: "Tudo o que espera por si está num só lugar.",
  open: "Cada coisa diz o que precisa de si.",
  why: "Aqui, uma chave que só você pode criar. O agente escreveu o que podia, e parou.",
  rules: "São as regras da Spec: o que só uma pessoa pode dar, quanto tempo, quanto dinheiro e quantas vezes o agente pode tentar o mesmo.",
  resume: "A Ana cria a chave e retoma a Spec, em direto.",
  kept: "A Spec continua onde estava: o mesmo branch, as mesmas decisões, nada feito duas vezes.",
  ready: "E termina como qualquer outra, com as suas provas.",
};

const it: FilmText = {
  title: "Quando qualcosa si ferma",
  about: "Un agente che si ferma e dice perché vale più di uno che tira a indovinare.",
  close: "Non ha tirato a indovinare.\nHa chiesto.",
  stopped: "Sui rail, una Spec si è fermata.",
  inbox: "Tutto ciò che ti aspetta è in un solo posto.",
  open: "Ogni cosa dice che cosa si aspetta da te.",
  why: "Qui, una chiave che puoi creare solo tu. L’agente ha scritto quel che poteva, e si è fermato.",
  rules: "Sono le regole della Spec: cosa può dare solo una persona, quanto tempo, quanta spesa e quante volte l’agente può ritentare la stessa cosa.",
  resume: "Ana crea la chiave e riprende la Spec, dal vivo.",
  kept: "La Spec continua da dov’era: stesso branch, stesse decisioni, niente fatto due volte.",
  ready: "E finisce come tutte le altre, con le sue prove.",
};

const zh: FilmText = {
  title: "当工作停下来时",
  about: "会停下来说明原因的代理，胜过一个靠猜的代理。",
  close: "它没有猜。\n它问了。",
  stopped: "Rail 上，有一个 Spec 停下了。",
  inbox: "所有等你处理的事，都在同一个地方。",
  open: "每一项都会说明，它需要你做什么。",
  why: "这里缺的是一个只有你能创建的密钥。代理写完了能写的部分，然后停下。",
  rules: "这些是 Spec 的规则：哪些东西只有人才能给、能用多久、能花多少，以及同一件事可以试几次。",
  resume: "安娜创建了密钥，然后实时接手。",
  kept: "它从停下的地方继续：同一个分支，同样的决定，没有一件事重做。",
  ready: "它和其他 Spec 一样完成，证明齐全。",
};

const ja: FilmText = {
  title: "何かが止まったとき",
  about: "推測で進むエージェントより、止まって理由を伝えるエージェントのほうが頼りになります。",
  close: "推測はしませんでした。\n聞いてくれました。",
  stopped: "レールで、Spec が一つ停止しています。",
  inbox: "あなたを待っているものは、すべて一か所に集まります。",
  open: "それぞれに、あなたに何をしてほしいかが書かれています。",
  why: "ここで必要なのは、あなたにしか作れないキーです。エージェントは書けるところまで書いて、止まりました。",
  rules: "これが Spec のルールです。人にしか用意できないもの、使える時間、使える金額、同じことを何回まで試せるか。",
  resume: "アナはキーを作り、ライブで引き継ぎます。",
  kept: "止まったところから続きます。同じブランチ、同じ決定のまま。やり直しは一つもありません。",
  ready: "そして、ほかの Spec と同じように、証明をそろえて終わります。",
};

export const texts: FilmTexts = { en, es, fr, de, pt, it, zh, ja };
