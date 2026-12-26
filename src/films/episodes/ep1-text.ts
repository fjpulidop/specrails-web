import type { FilmText, FilmTexts } from "@/films/script";

const en: FilmText = {
  title: "Adding a project",
  about: "A project is the repositories a piece of work needs. You do not have to know which.",
  close: "You bring the goal.\nThe repositories follow.",
  idea: "Ana says what she is after. She does not say where the code is.",
  plan: "The agent looks through her repositories and proposes the ones this work needs, and why.",
  fresh: "The map does not exist anywhere yet, so it proposes a new repository.",
  approve: "She can untick, rename or move them. Then she approves.",
  ready: "They are cloned, the project is there, and the mission goes on inside it.",
  intent: "From here on, each Intent says which of the project’s repositories it changes.",
  folder: "If the code is already on your computer, add its folder yourself.",
  settings: "Everything else can wait. The agent finds out how the project is tested.",
  path: "/Users/ana/code/newsletter",
};

const es: FilmText = {
  title: "Añadir un proyecto",
  about: "Un proyecto son los repositorios que necesita un trabajo. No hace falta que sepas cuáles.",
  close: "Tú traes el objetivo.\nLos repositorios vienen detrás.",
  idea: "Ana dice lo que busca. No dice dónde está el código.",
  plan: "El agente mira sus repositorios y propone los que necesita este trabajo, y por qué.",
  fresh: "El mapa todavía no existe en ningún sitio, así que propone un repositorio nuevo.",
  approve: "Ana puede desmarcarlos, cambiarles el nombre o la carpeta. Después, aprueba.",
  ready: "Se clonan, el proyecto ya está, y la misión sigue dentro de él.",
  intent: "A partir de aquí, cada Intent dice qué repositorios del proyecto cambia.",
  folder: "Si el código ya está en tu ordenador, añade tú su carpeta.",
  settings: "Lo demás puede esperar. El agente averigua cómo se prueba el proyecto.",
  path: "/Users/ana/code/newsletter",
};

const fr: FilmText = {
  title: "Ajouter un projet",
  about: "Un projet, ce sont les dépôts dont un travail a besoin. Inutile de savoir lesquels.",
  close: "Vous apportez l’objectif.\nLes dépôts suivent.",
  idea: "Ana dit ce qu’elle cherche. Elle ne dit pas où est le code.",
  plan: "L’agent parcourt ses dépôts et propose ceux qu’il faut pour ce travail, en disant pourquoi.",
  fresh: "La carte n’existe encore nulle part, alors il propose un nouveau dépôt.",
  approve: "Elle peut les décocher, les renommer, les changer de dossier. Puis elle approuve.",
  ready: "Ils sont clonés, le projet est là, et la mission continue à l’intérieur.",
  intent: "Désormais, chaque Intent dit quels dépôts du projet il modifie.",
  folder: "Si le code est déjà sur votre ordinateur, ajoutez son dossier.",
  settings: "Le reste peut attendre. L’agent trouve comment le projet se teste.",
  path: "/Users/ana/code/newsletter",
};

const de: FilmText = {
  title: "Ein Projekt hinzufügen",
  about: "Ein Projekt sind die Repositorys, die eine Aufgabe braucht. Du musst nicht wissen, welche.",
  close: "Du bringst das Ziel.\nDie Repositorys kommen nach.",
  idea: "Ana sagt, was sie vorhat. Wo der Code liegt, sagt sie nicht.",
  plan: "Der Agent sieht ihre Repositorys durch und schlägt vor, welche es dafür braucht, und sagt, warum.",
  fresh: "Die Karte gibt es noch nirgends, also schlägt er ein neues Repository vor.",
  approve: "Sie kann sie abwählen, umbenennen oder verschieben. Dann stimmt sie zu.",
  ready: "Sie werden geklont, das Projekt steht, und die Mission geht dort weiter.",
  intent: "Ab jetzt sagt jeder Intent, welche Repositorys er ändert.",
  folder: "Liegt der Code schon auf deinem Computer, füg den Ordner selbst hinzu.",
  settings: "Der Rest kann warten. Wie man das Projekt testet, findet der Agent heraus.",
  path: "/Users/ana/code/newsletter",
};

const pt: FilmText = {
  title: "Adicionar um projeto",
  about: "Um projeto são os repositórios de que um trabalho precisa. Não tem de saber quais.",
  close: "Traga o objetivo.\nOs repositórios vêm atrás.",
  idea: "A Ana diz o que pretende. Não diz onde está o código.",
  plan: "O agente percorre os repositórios dela e propõe os que este trabalho pede, e diz porquê.",
  fresh: "O mapa ainda não existe em lado nenhum, por isso propõe um repositório novo.",
  approve: "Ela pode desmarcá-los, mudar-lhes o nome ou a pasta. Depois, aprova.",
  ready: "São clonados, o projeto já lá está, e a missão continua dentro dele.",
  intent: "A partir daqui, cada Intent diz que repositórios altera.",
  folder: "Se o código já está no seu computador, adicione logo a pasta.",
  settings: "O resto pode esperar. O agente descobre como se testa o projeto.",
  path: "/Users/ana/code/newsletter",
};

const it: FilmText = {
  title: "Aggiungere un progetto",
  about: "Un progetto sono i repository che servono a un lavoro. Non serve che tu sappia quali.",
  close: "Tu porti l’obiettivo.\nI repository vengono dietro.",
  idea: "Ana dice cosa vuole ottenere. Non dice dov’è il codice.",
  plan: "L’agente guarda i suoi repository e propone quelli che servono a questo lavoro, e perché.",
  fresh: "La mappa non esiste ancora da nessuna parte, così propone un repository nuovo.",
  approve: "Può deselezionarli o cambiarne nome e cartella. Poi approva.",
  ready: "Vengono clonati, il progetto c’è, e la missione continua lì dentro.",
  intent: "Da qui in poi, ogni Intent dice quali repository del progetto cambia.",
  folder: "Se il codice è già sul tuo computer, aggiungi tu la sua cartella.",
  settings: "Il resto può aspettare. L’agente scopre da sé come si testa il progetto.",
  path: "/Users/ana/code/newsletter",
};

const zh: FilmText = {
  title: "添加项目",
  about: "项目，就是一项工作所需要的仓库。你不必知道是哪些。",
  close: "你带来目标。\n仓库随后就到。",
  idea: "安娜说出她想达成的事。她没有说代码在哪里。",
  plan: "代理查看她的仓库，提出这项工作需要哪些，并说明原因。",
  fresh: "哪里都还没有地图，所以它建议新建一个仓库。",
  approve: "她可以取消勾选、改名，或者换个文件夹。然后批准。",
  ready: "仓库克隆好了，项目已经就位，任务在里面继续。",
  intent: "从这里起，每个 Intent 都会说明要改项目里的哪些仓库。",
  folder: "如果代码已经在你的电脑上，自己添加它的文件夹就行。",
  settings: "其他的都可以以后再说。项目怎么测试，代理会自己弄清楚。",
  path: "/Users/ana/code/newsletter",
};

const ja: FilmText = {
  title: "プロジェクトを追加する",
  about: "プロジェクトとは、ある仕事に必要なリポジトリの集まりです。どれが必要か、知らなくてもかまいません。",
  close: "あなたは目標を持ってくるだけ。\nリポジトリは後からついてきます。",
  idea: "アナは、かなえたいことを話します。コードがどこにあるかは言いません。",
  plan: "エージェントはアナのリポジトリを調べ、この仕事に必要なものを、理由とともに提案します。",
  fresh: "地図はまだどこにもありません。そこで、新しいリポジトリを提案します。",
  approve: "チェックを外すことも、名前やフォルダーを変えることもできます。それから承認します。",
  ready: "クローンが済み、プロジェクトができました。ミッションはその中で続きます。",
  intent: "ここからは、どの Intent にも、どのリポジトリを変更するかが書かれます。",
  folder: "コードがすでに手元のコンピューターにあるなら、そのフォルダーを自分で追加できます。",
  settings: "ほかのことは後でかまいません。テストの方法は、エージェントが見つけます。",
  path: "/Users/ana/code/newsletter",
};

export const texts: FilmTexts = { en, es, fr, de, pt, it, zh, ja };
