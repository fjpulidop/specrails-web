import type { LanguageId } from "@/lib/i18n";

export interface CloudPoint {
  title: string;
  body: string;
}

/** The same three pieces of work, as they are read where they are done and on another computer. */
export interface CloudFigureCopy {
  laptop: string;
  office: string;
  phone: string;
  /** Where the phone has no picture of its own. */
  phoneToo: string;
  /** What the cloud makes of what it keeps. */
  sealed: string;
  /** A Spec, a mission and a chain, in this order. */
  rows: [CloudFigureRow, CloudFigureRow, CloudFigureRow];
  /** What does not go to the cloud: heading, and code, keys and attached files. */
  stays: string;
  staying: [string, string, string];
  caption: string;
}
export interface CloudFigureRow {
  name: string;
  here: string;
  there: string;
}

export interface CloudCopy {
  /** The headline of the page, in two halves. */
  title: string;
  accent: string;
  body: string;
  /** Nobody needs it to use Specrails. */
  choice: string;
  /** Beside its name, while it is not open to everybody. */
  soon: string;
  /** Who gets in meanwhile. */
  invited: string;
  /** Link to the page from elsewhere. */
  discover: string;
  /** Link to its film of the Learn series. */
  film: string;
  figure: CloudFigureCopy;
  canTitle: string;
  canBody: string;
  /** Other computers, missions, orders, the phone, spending, a new computer, history. In this order. */
  can: [CloudPoint, CloudPoint, CloudPoint, CloudPoint, CloudPoint, CloudPoint, CloudPoint];
  howTitle: string;
  /** Signing in, the recovery code, letting in, what each computer accepts. In this order. */
  how: [CloudPoint, CloudPoint, CloudPoint, CloudPoint];
  keptTitle: string;
  goes: string;
  goesNote: string;
  going: string[];
  stays: string;
  staysNote: string;
  staying: string[];
  /** What our server does see. */
  sees: string;
  /** What is left behind on leaving. */
  leave: string;
  privacy: string;
  notTitle: string;
  not: [CloudPoint, CloudPoint, CloudPoint];
}

/** Specrails Cloud, on its page and wherever the site speaks of it. The names of things are the ones the app uses in each language. */
export const CLOUD_COPY: Record<LanguageId, CloudCopy> = {
  en: {
    title: "Start on one computer.",
    accent: "Go on from another.",
    body: "Sign in, choose your projects and open them on each of your computers: you have their Specs, missions and settings there, and you follow them from your phone. Your projects are encrypted before they leave, and only the computers and phones you let in can read them.",
    choice: "It is up to you. Without the cloud, your projects stay on your computer, with no account.",
    soon: "Coming soon",
    invited: "Cloud is by invitation only, for now.",
    discover: "Discover Cloud",
    film: "Watch the film",
    figure: {
      laptop: "Your laptop",
      office: "Your office computer",
      phone: "Your phone",
      phoneToo: "On your phone too",
      sealed: "Encrypted. We cannot read it.",
      rows: [
        { name: "Repeat an order", here: "Building, step 3 of 5", there: "Being built on your laptop" },
        { name: "Returns page", here: "Waiting for you", there: "Waiting for you on your laptop" },
        { name: "Order notices", here: "1 of 3 Specs ready", there: "1 of 3 Specs ready" },
      ],
      stays: "Not in the cloud",
      staying: ["Code", "Keys", "Attached files"],
      caption: "Your projects go to the cloud encrypted. They open only on the computers and phones you let in.",
    },
    canTitle: "What you can do",
    canBody: "Your computers go on doing the work. The cloud keeps them in step.",
    can: [
      { title: "See what each computer is doing", body: "Each Spec says which of your computers is building it, what step it is at and whether it is waiting for you. Each mission says where its agent is working." },
      { title: "Go on with a mission where you are", body: "Press “Continue here” and write. Its messages and its Spec come with it, and the other computer stops writing in it. What that computer had not pushed to the repository stays there." },
      { title: "Ask another computer to build", body: "Launch a Spec from your laptop and have the office computer build it, with its own agents. From where you are you can stop it, answer what it asks and have it delivered." },
      { title: "Follow the work from your phone", body: "You can sign in to Companion too, and see your projects even with your computers off. Turn its notices on and your computers tell you when an agent waits for you or a Spec built alone is ready, even with the app closed." },
      { title: "Know what you spend on all your computers", body: "A project adds up what your computers spend on it and says how much each one spent. Limits count on each computer separately." },
      { title: "Set up a new computer in one go", body: "“Open all here” brings a whole profile: its projects open one after another, and the missing ones are cloned from GitHub. Those that are not on GitHub are left for you to open, and Specrails tells you which programs and sign-ins that computer lacks." },
      { title: "Go back to what a Spec said", body: "Its history says who changed what, when and on which computer. See how it was and bring back what it asked for." },
    ],
    howTitle: "How it works",
    how: [
      { title: "Sign in with GitHub", body: "In Settings ▸ Profiles. GitHub only tells Specrails who you are: it gives no access to your repositories. Make a profile, for work or for home, and move the projects you choose into it." },
      { title: "Keep your recovery code", body: "Once you say you have saved it, it is not shown again. It opens your profiles if you lose all your computers; without it nobody can get them back, not even us." },
      { title: "Let in your other computers and your phone", body: "Sign in there too. Both screens show some letters: if they are the same, let it in. From then on it can read all your profiles, and a computer can also change them." },
      { title: "Decide what each computer accepts", body: "At first, none of them does what another one asks. You allow it at the computer that will do the work, and only for the ones you choose." },
    ],
    keptTitle: "What goes to the cloud, and what does not",
    goes: "Goes to the cloud",
    goesNote: "Encrypted on your computer before it leaves.",
    going: [
      "Your Specs and chains, with their history and how each build is going",
      "Your missions, with everything said in them, including the code they quote",
      "What each computer spends, added up by day",
      "The settings, rules and instructions of each project. Its verification commands go as they are written: keep no secrets in them",
      "Your preferences in the app, such as the theme and the limits",
    ],
    stays: "Does not go to the cloud",
    staysNote: "Not even encrypted.",
    staying: [
      "Your code. It still travels with Git, as always",
      "The keys and sign-ins of Claude, Codex and your other providers",
      "The values of your environment variables. Only their names go",
      "Attached files. Of those in a mission the names go, and its pictures only pass through, encrypted, when your phone asks for them",
      "What your checks and proofs print",
    ],
    sees: "Our server cannot read your projects, not even their names. It does see your GitHub name, what your computers and phones are called, which one is working, how much is stored and when it changes, when one asks another for something and which phones get notices.",
    leave: "Remove a computer or a phone and the keys change: nothing written from then on opens there. The recovery code changes too: keep the new one. You can delete the account whenever you want: what the cloud keeps is deleted, its daily copies forget it in about five weeks, and your projects stay on your computers. The privacy policy says what little is left after that.",
    privacy: "Read the privacy policy",
    notTitle: "What the cloud does not do",
    not: [
      { title: "Build in the cloud", body: "Your computers do the work. One that is off, asleep or with Specrails closed builds nothing and sends no notices." },
      { title: "Merge from afar", body: "You cannot ask another computer to accept an Intent, to merge, or to change a setting, a rule or a limit. Nor can your phone, through the cloud. But the settings of a project in a profile are the same on all your computers: change one here and it changes there." },
      { title: "Share with other people", body: "A profile joins your own computers and phones. Working with others is still done with Git." },
    ],
  },
  es: {
    title: "Empieza en un ordenador.",
    accent: "Sigue en otro.",
    body: "Entra con tu cuenta, elige tus proyectos y ábrelos en cada uno de tus ordenadores: tendrás allí sus Specs, sus misiones y sus ajustes, y los seguirás desde el móvil. Tus proyectos se cifran antes de salir, y solo pueden leerlos los ordenadores y móviles que dejas entrar.",
    choice: "Tú eliges. Sin la nube, tus proyectos se quedan en tu ordenador y no hace falta ninguna cuenta.",
    soon: "Próximamente",
    invited: "Cloud, de momento, solo con invitación.",
    discover: "Descubrir Cloud",
    film: "Ver la película",
    figure: {
      laptop: "Tu portátil",
      office: "El ordenador de la oficina",
      phone: "Tu móvil",
      phoneToo: "También en tu móvil",
      sealed: "Cifrado. No podemos leerlo.",
      rows: [
        { name: "Repetir un pedido", here: "Construyéndose, paso 3 de 5", there: "Construyéndose en tu portátil" },
        { name: "Devoluciones", here: "Te espera", there: "Te espera en tu portátil" },
        { name: "Avisos de pedidos", here: "1 de 3 Specs lista", there: "1 de 3 Specs lista" },
      ],
      stays: "No va a la nube",
      staying: ["Código", "Claves", "Adjuntos"],
      caption: "Tus proyectos van a la nube cifrados. Solo se abren en los ordenadores y móviles que dejas entrar.",
    },
    canTitle: "Lo que puedes hacer",
    canBody: "El trabajo lo siguen haciendo tus ordenadores. La nube hace que todos estén al día.",
    can: [
      { title: "Ver en qué anda cada ordenador", body: "Cada Spec dice qué ordenador la está construyendo, por qué paso va y si te espera. Cada misión dice dónde trabaja su agente." },
      { title: "Seguir con una misión donde estés", body: "Pulsa «Seguir aquí» y escribe. Sus mensajes y su Spec vienen con ella, y el otro ordenador deja de escribir en ella. Lo que ese no hubiera subido al repositorio se queda allí." },
      { title: "Pedirle a otro ordenador que construya", body: "Lanza una Spec desde el portátil y que la construya el ordenador de la oficina, con sus propios agentes. Desde donde estés puedes pararla, contestar a lo que pregunta y mandar que se entregue." },
      { title: "Seguir el trabajo desde el móvil", body: "En Companion también entras con tu cuenta, y ves tus proyectos aunque los ordenadores estén apagados. Activa sus avisos y tus ordenadores te dirán cuándo te espera un agente o está lista una Spec que se ha construido sola, también con la app cerrada." },
      { title: "Saber lo que gastas en todos tus ordenadores", body: "Un proyecto suma lo que gastan en él tus ordenadores y dice cuánto ha gastado cada uno. Los límites cuentan en cada ordenador por separado." },
      { title: "Preparar de una vez un ordenador nuevo", body: "«Abrir todo aquí» trae un perfil entero: abre sus proyectos uno tras otro y clona de GitHub los que faltan. Los que no están en GitHub los abres tú, y Specrails te dice qué programas y sesiones le faltan a ese ordenador." },
      { title: "Volver a lo que decía una Spec", body: "Su historial dice quién cambió qué, cuándo y en qué ordenador. Mira cómo estaba y recupera lo que pedía." },
    ],
    howTitle: "Cómo funciona",
    how: [
      { title: "Entra con GitHub", body: "En Ajustes ▸ Perfiles. GitHub solo le dice a Specrails quién eres: no da acceso a tus repositorios. Crea un perfil, para el trabajo o para casa, y mueve a él los proyectos que quieras." },
      { title: "Guarda tu código de recuperación", body: "Cuando dices que lo has guardado, no se vuelve a enseñar. Abre tus perfiles si pierdes todos tus ordenadores; sin él no los puede recuperar nadie, ni siquiera nosotros." },
      { title: "Deja entrar a tus otros ordenadores y a tu móvil", body: "Entra también allí con tu cuenta. Las dos pantallas enseñan unas letras: si son las mismas, déjalo entrar. Desde entonces puede leer todos tus perfiles y, si es un ordenador, también cambiarlos." },
      { title: "Decide qué acepta cada ordenador", body: "Al principio, ninguno hace lo que le pide otro. Se lo permites delante del ordenador que va a hacer el trabajo, y solo a los que tú elijas." },
    ],
    keptTitle: "Qué va a la nube y qué no",
    goes: "Va a la nube",
    goesNote: "Cifrado en tu ordenador antes de salir.",
    going: [
      "Tus Specs y cadenas, con su historial y cómo va su construcción",
      "Tus misiones, con todo lo que se ha dicho en ellas, también el código que citan",
      "Lo que gasta cada ordenador, sumado por días",
      "Los ajustes, las reglas y las instrucciones de cada proyecto. Sus comandos de verificación van tal como están escritos: no pongas secretos en ellos",
      "Tus preferencias de la app, como el tema y los límites",
    ],
    stays: "No va a la nube",
    staysNote: "Ni siquiera cifrado.",
    staying: [
      "Tu código. Sigue viajando con Git, como siempre",
      "Las claves y sesiones de Claude, Codex y tus otros proveedores",
      "Los valores de tus variables de entorno. Solo van sus nombres",
      "Los archivos adjuntos. De los de una misión van los nombres, y sus imágenes solo pasan, cifradas, cuando tu móvil las pide",
      "La salida de tus comprobaciones y pruebas",
    ],
    sees: "Nuestro servidor no puede leer tus proyectos, ni siquiera sus nombres. Sí ve tu nombre de GitHub, cómo se llaman tus ordenadores y móviles, cuál está trabajando, cuánto hay guardado y cuándo cambia, cuándo uno le pide algo a otro y qué móviles reciben avisos.",
    leave: "Si quitas un ordenador o un móvil, cambian las claves: nada de lo que se escriba desde entonces se abre allí. El código de recuperación también cambia: guarda el nuevo. Puedes borrar la cuenta cuando quieras: se borra lo que guarda la nube, sus copias diarias lo olvidan en unas cinco semanas y tus proyectos siguen en tus ordenadores. La política de privacidad dice lo poco que queda después.",
    privacy: "Leer la política de privacidad",
    notTitle: "Lo que no hace la nube",
    not: [
      { title: "Construir en la nube", body: "El trabajo lo hacen tus ordenadores. Uno apagado, en reposo o con Specrails cerrado no construye nada ni envía avisos." },
      { title: "Fusionar desde lejos", body: "No puedes pedirle a otro ordenador que acepte un Intent, que fusione ni que cambie un ajuste, una regla o un límite. Tampoco desde el móvil, a través de la nube. Pero los ajustes de un proyecto de un perfil son los mismos en todos tus ordenadores: si cambias uno aquí, cambia allí." },
      { title: "Compartir con otras personas", body: "Un perfil une tus propios ordenadores y móviles. Para trabajar con otros sigue estando Git." },
    ],
  },
  fr: {
    title: "Commencez sur un ordinateur.",
    accent: "Continuez sur un autre.",
    body: "Connectez-vous, choisissez vos projets et ouvrez-les sur chacun de vos ordinateurs : vous y retrouvez leurs Specs, leurs missions et leurs paramètres, et vous les suivez depuis votre téléphone. Vos projets sont chiffrés avant de partir, et seuls les ordinateurs et téléphones que vous laissez entrer peuvent les lire.",
    choice: "C’est vous qui choisissez. Sans le cloud, vos projets restent sur votre ordinateur, sans aucun compte.",
    soon: "Bientôt disponible",
    invited: "Cloud est sur invitation uniquement, pour l’instant.",
    discover: "Découvrir Cloud",
    film: "Voir le film",
    figure: {
      laptop: "Votre ordinateur portable",
      office: "Celui du bureau",
      phone: "Votre téléphone",
      phoneToo: "Et aussi sur votre téléphone",
      sealed: "Chiffré. Nous ne pouvons pas le lire.",
      rows: [
        { name: "Commander à nouveau", here: "En construction, étape 3 sur 5", there: "En construction sur le portable" },
        { name: "Page des retours", here: "Vous attend", there: "Vous attend sur le portable" },
        { name: "Suivi des commandes", here: "1 Spec sur 3 prête", there: "1 Spec sur 3 prête" },
      ],
      stays: "Pas dans le cloud",
      staying: ["Code", "Clés", "Fichiers joints"],
      caption: "Vos projets partent chiffrés dans le cloud, et ne s’ouvrent que sur les ordinateurs et téléphones que vous laissez entrer.",
    },
    canTitle: "Ce que vous pouvez faire",
    canBody: "Ce sont toujours vos ordinateurs qui travaillent. Le cloud les garde tous à jour.",
    can: [
      { title: "Voir ce que fait chaque ordinateur", body: "Chaque Spec indique quel ordinateur la construit, à quelle étape elle en est et si elle vous attend. Chaque mission indique où travaille son agent." },
      { title: "Continuer une mission là où vous êtes", body: "Cliquez sur « Continuer ici » et écrivez. Ses messages et sa Spec viennent avec elle, et l’autre ordinateur cesse d’y écrire. Ce qu’il n’avait pas poussé vers le dépôt reste là-bas." },
      { title: "Demander à un autre ordinateur de construire", body: "Lancez une Spec depuis votre ordinateur portable et laissez celui du bureau la construire, avec ses propres agents. De là où vous êtes, vous pouvez l’arrêter, répondre à ses questions et la faire livrer." },
      { title: "Suivre le travail depuis votre téléphone", body: "Dans Companion aussi, vous vous connectez, et vous voyez vos projets même quand vos ordinateurs sont éteints. Activez ses notifications : vos ordinateurs vous préviennent quand un agent vous attend ou qu’une Spec construite seule est prête, même app fermée." },
      { title: "Savoir ce que vous dépensez en tout", body: "Un projet additionne ce que vos ordinateurs y dépensent et dit combien pour chacun. Les limites comptent séparément sur chaque ordinateur." },
      { title: "Préparer un nouvel ordinateur d’un seul coup", body: "« Tout ouvrir ici » apporte un profil entier : ses projets s’ouvrent l’un après l’autre et ceux qui manquent sont clonés depuis GitHub. Ceux qui ne sont pas sur GitHub, c’est vous qui les ouvrez, et Specrails vous dit quels programmes et quelles connexions manquent à cet ordinateur." },
      { title: "Revenir à ce que disait une Spec", body: "Son historique dit qui a changé quoi, quand et sur quel ordinateur. Regardez comment elle était et rétablissez ce qu’elle demandait." },
    ],
    howTitle: "Comment ça marche",
    how: [
      { title: "Connectez-vous avec GitHub", body: "Dans Paramètres ▸ Profils. GitHub dit seulement à Specrails qui vous êtes : il ne donne aucun accès à vos dépôts. Créez un profil, pour le travail ou pour la maison, et déplacez-y les projets de votre choix." },
      { title: "Gardez votre code de récupération", body: "Une fois que vous avez dit l’avoir gardé, il ne s’affiche plus. Il ouvre vos profils si vous perdez tous vos ordinateurs ; sans lui, personne ne peut les récupérer, pas même nous." },
      { title: "Laissez entrer vos autres ordinateurs et votre téléphone", body: "Connectez-vous là aussi. Les deux écrans affichent des lettres : si ce sont les mêmes, laissez entrer le nouveau. Il peut alors lire tous vos profils et, si c’est un ordinateur, les modifier aussi." },
      { title: "Décidez de ce qu’accepte chaque ordinateur", body: "Au départ, aucun ne fait ce qu’un autre lui demande. Vous donnez votre accord devant l’ordinateur qui fera le travail, et seulement pour ceux que vous choisissez." },
    ],
    keptTitle: "Ce qui part dans le cloud, et ce qui n’y va pas",
    goes: "Part dans le cloud",
    goesNote: "Chiffré sur votre ordinateur avant de partir.",
    going: [
      "Vos Specs et vos chaînes, avec leur historique et l’avancement de leur construction",
      "Vos missions, avec tout ce qui s’y est dit, y compris le code qu’elles citent",
      "Ce que dépense chaque ordinateur, additionné par jour",
      "Les paramètres, les règles et les instructions de chaque projet. Ses commandes de vérification partent telles qu’elles sont écrites : n’y mettez aucun secret",
      "Vos préférences dans l’app, comme le thème et les limites",
    ],
    stays: "Ne part pas dans le cloud",
    staysNote: "Pas même chiffré.",
    staying: [
      "Votre code. Il continue de voyager avec Git, comme toujours",
      "Les clés et les connexions de Claude, de Codex et de vos autres fournisseurs",
      "Les valeurs de vos variables d’environnement. Seuls leurs noms partent",
      "Les fichiers joints. De ceux d’une mission, les noms partent, et ses images ne font que passer, chiffrées, quand votre téléphone les demande",
      "Ce qu’affichent vos vérifications et vos preuves",
    ],
    sees: "Notre serveur ne peut pas lire vos projets, pas même leurs noms. Il voit en revanche votre nom GitHub, comment s’appellent vos ordinateurs et téléphones, lequel travaille, la place que prend ce qui est gardé et quand cela change, quand l’un demande quelque chose à un autre et quels téléphones reçoivent des notifications.",
    leave: "Si vous retirez un ordinateur ou un téléphone, les clés changent : rien de ce qui est écrit ensuite ne s’y ouvre. Le code de récupération change aussi : gardez le nouveau. Vous pouvez supprimer le compte quand vous voulez : ce que garde le cloud est supprimé, ses copies quotidiennes l’oublient en cinq semaines environ, et vos projets restent sur vos ordinateurs. La politique de confidentialité dit le peu qui reste ensuite.",
    privacy: "Lire la politique de confidentialité",
    notTitle: "Ce que le cloud ne fait pas",
    not: [
      { title: "Construire dans le cloud", body: "Ce sont vos ordinateurs qui travaillent. Éteint, en veille ou avec Specrails fermé, un ordinateur ne construit rien et n’envoie aucune notification." },
      { title: "Fusionner à distance", body: "Vous ne pouvez pas demander à un autre ordinateur d’accepter un Intent, de fusionner, ni de changer un paramètre, une règle ou une limite. Depuis le téléphone, par le cloud, non plus. Mais les paramètres d’un projet d’un profil sont les mêmes sur tous vos ordinateurs : changez-en un ici, il change là-bas." },
      { title: "Partager avec d’autres personnes", body: "Un profil réunit vos propres ordinateurs et téléphones. Pour travailler à plusieurs, il y a toujours Git." },
    ],
  },
  de: {
    title: "Starte an einem Computer.",
    accent: "Mach am anderen weiter.",
    body: "Melde dich an, wähle deine Projekte und öffne sie auf jedem deiner Computer: Deren Specs, Missionen und Einstellungen hast du dann auch dort, und vom Telefon aus bleibst du dran. Deine Projekte werden verschlüsselt, bevor sie deinen Computer verlassen, und nur die Computer und Telefone, die du hereinlässt, können sie lesen.",
    choice: "Du entscheidest. Ohne die Cloud bleiben deine Projekte auf deinem Computer, ganz ohne Konto.",
    soon: "Demnächst",
    invited: "Cloud gibt es vorerst nur auf Einladung.",
    discover: "Cloud entdecken",
    film: "Den Film ansehen",
    figure: {
      laptop: "Dein Laptop",
      office: "Dein Computer im Büro",
      phone: "Dein Telefon",
      phoneToo: "Auch auf deinem Telefon",
      sealed: "Verschlüsselt. Wir können es nicht lesen.",
      rows: [
        { name: "Bestellung wiederholen", here: "Wird gebaut, Schritt 3 von 5", there: "Wird auf dem Laptop gebaut" },
        { name: "Seite für Rückgaben", here: "Wartet auf dich", there: "Wartet auf dem Laptop auf dich" },
        { name: "Infos zur Bestellung", here: "1 von 3 Specs bereit", there: "1 von 3 Specs bereit" },
      ],
      stays: "Nicht in der Cloud",
      staying: ["Code", "Schlüssel", "Anhänge"],
      caption: "Deine Projekte gehen verschlüsselt in die Cloud. Öffnen lassen sie sich nur auf den Computern und Telefonen, die du hereinlässt.",
    },
    canTitle: "Was du tun kannst",
    canBody: "Die Arbeit machen weiterhin deine Computer. Die Cloud hält sie auf demselben Stand.",
    can: [
      { title: "Sehen, was jeder Computer macht", body: "Jede Spec sagt, welcher deiner Computer sie baut, bei welchem Schritt sie ist und ob sie auf dich wartet. Jede Mission sagt, wo ihr Agent arbeitet." },
      { title: "Mit einer Mission weitermachen, wo du bist", body: "Drück auf „Hier weitermachen“ und schreib. Die Nachrichten der Mission und ihre Spec kommen mit, und der andere Computer schreibt nicht mehr darin. Was er noch nicht ins Repository gepusht hatte, bleibt bei ihm." },
      { title: "Einen anderen Computer bauen lassen", body: "Starte eine Spec am Laptop und lass sie vom Computer im Büro bauen, mit seinen eigenen Agenten. Von dort, wo du bist, kannst du sie stoppen, ihre Fragen beantworten und sie liefern lassen." },
      { title: "Vom Telefon aus dranbleiben", body: "Auch in Companion meldest du dich an und siehst deine Projekte, selbst wenn deine Computer aus sind. Schalte die Benachrichtigungen ein, und deine Computer sagen dir Bescheid, wenn ein Agent auf dich wartet oder eine allein gebaute Spec bereit ist, auch bei geschlossener App." },
      { title: "Wissen, was alle deine Computer ausgeben", body: "Ein Projekt zählt zusammen, was deine Computer darin ausgeben, und sagt, wie viel es bei jedem war. Limits gelten für jeden Computer einzeln." },
      { title: "Einen neuen Computer in einem Zug einrichten", body: "„Alle hier öffnen“ holt ein ganzes Profil: Seine Projekte öffnen sich nacheinander, und fehlende werden von GitHub geklont. Was nicht auf GitHub liegt, öffnest du selbst, und Specrails sagt dir, welche Programme und Anmeldungen dem Computer fehlen." },
      { title: "Zurück zu dem, was eine Spec sagte", body: "Der Verlauf zeigt, wer was wann und auf welchem Computer geändert hat. Sieh dir eine frühere Version an und hol ihre Vorgaben zurück." },
    ],
    howTitle: "So funktioniert es",
    how: [
      { title: "Melde dich mit GitHub an", body: "Unter Einstellungen ▸ Profile. GitHub sagt Specrails nur, wer du bist: Zugriff auf deine Repositorys gibt es nicht. Leg ein Profil an, für die Arbeit oder für zu Hause, und verschieb die Projekte hinein, die du willst." },
      { title: "Bewahr deinen Wiederherstellungscode auf", body: "Sobald du bestätigst, dass du ihn aufbewahrt hast, wird er nicht mehr angezeigt. Er öffnet deine Profile, wenn du alle deine Computer verlierst; ohne ihn kann sie niemand wiederherstellen, auch wir nicht." },
      { title: "Lass deine anderen Computer und dein Telefon herein", body: "Melde dich auch dort an. Beide Bildschirme zeigen Buchstaben: Sind es dieselben, lass den Computer oder das Telefon herein. Von da an sind dort alle deine Profile lesbar, und ein Computer kann sie auch ändern." },
      { title: "Entscheide, was jeder Computer annimmt", body: "Am Anfang nimmt keiner Aufträge von anderen an. Du schaltest das an dem Computer ein, der die Arbeit machen soll, und nur für die, die du auswählst." },
    ],
    keptTitle: "Was in die Cloud geht und was nicht",
    goes: "Geht in die Cloud",
    goesNote: "Auf deinem Computer verschlüsselt, bevor es ihn verlässt.",
    going: [
      "Deine Specs und Ketten, mit ihrem Verlauf und wie weit sie gebaut sind",
      "Deine Missionen, mit allem, was darin gesagt wurde, auch dem Code, den sie zitieren",
      "Was jeder Computer ausgibt, nach Tagen summiert",
      "Einstellungen, Regeln und Anweisungen jedes Projekts. Seine Prüfbefehle gehen so mit, wie sie geschrieben sind: Schreib keine Geheimnisse hinein",
      "Deine App-Einstellungen, etwa Design und Limits",
    ],
    stays: "Geht nicht in die Cloud",
    staysNote: "Auch nicht verschlüsselt.",
    staying: [
      "Dein Code. Er geht weiter über Git, wie immer",
      "Schlüssel und Anmeldungen von Claude, Codex und deinen anderen Anbietern",
      "Die Werte deiner Umgebungsvariablen. Nur ihre Namen gehen mit",
      "Angehängte Dateien. Bei denen einer Mission gehen die Namen mit, und ihre Bilder laufen nur verschlüsselt durch, wenn dein Telefon sie anfordert",
      "Was deine Prüfungen und Nachweise ausgeben",
    ],
    sees: "Unser Server kann deine Projekte nicht lesen, nicht einmal ihre Namen. Er sieht aber deinen GitHub-Namen, wie deine Computer und Telefone heißen, welcher Computer gerade arbeitet, wie viel gespeichert ist und wann sich etwas ändert, wann sie einander um etwas bitten und welche Telefone Benachrichtigungen bekommen.",
    leave: "Entfernst du einen Computer oder ein Telefon, ändern sich die Schlüssel: Nichts, was danach geschrieben wird, lässt sich dort öffnen. Auch der Wiederherstellungscode ändert sich: Bewahr den neuen auf. Das Konto kannst du jederzeit löschen: Was die Cloud aufbewahrt, wird gelöscht, ihre täglichen Kopien vergessen es in etwa fünf Wochen, und deine Projekte bleiben auf deinen Computern. Das wenige, was danach bleibt, steht in der Datenschutzerklärung.",
    privacy: "Datenschutzerklärung lesen",
    notTitle: "Was die Cloud nicht tut",
    not: [
      { title: "In der Cloud bauen", body: "Die Arbeit machen deine Computer. Ist einer aus, im Ruhezustand oder Specrails dort geschlossen, baut er nichts und schickt keine Benachrichtigungen." },
      { title: "Aus der Ferne mergen", body: "Du kannst einen anderen Computer nicht bitten, einen Intent anzunehmen, zu mergen oder eine Einstellung, eine Regel oder ein Limit zu ändern. Vom Telefon aus über die Cloud geht das auch nicht. Aber die Einstellungen eines Projekts in einem Profil sind auf allen deinen Computern dieselben: Änderst du hier eine, ändert sie sich auch dort." },
      { title: "Mit anderen teilen", body: "Ein Profil verbindet deine eigenen Computer und Telefone. Für die Arbeit mit anderen gibt es weiterhin Git." },
    ],
  },
  pt: {
    title: "Comece num computador.",
    accent: "Continue noutro.",
    body: "Entre com a sua conta, escolha os seus projetos e abra-os em cada um dos seus computadores: terá lá as Specs, as missões e as definições deles, e pode acompanhá-los pelo telemóvel. Os seus projetos são cifrados antes de sair, e só os conseguem ler os computadores e telemóveis que deixar entrar.",
    choice: "A escolha é sua. Sem a nuvem, os seus projetos ficam no seu computador e não é preciso nenhuma conta.",
    soon: "Em breve",
    invited: "O Cloud, por agora, é só por convite.",
    discover: "Conhecer o Cloud",
    film: "Ver o filme",
    figure: {
      laptop: "O seu portátil",
      office: "Computador do escritório",
      phone: "O seu telemóvel",
      phoneToo: "Também no seu telemóvel",
      sealed: "Cifrado. Não o conseguimos ler.",
      rows: [
        { name: "Repetir encomenda", here: "Em construção, passo 3 de 5", there: "Em construção no seu portátil" },
        { name: "Página de devoluções", here: "À sua espera", there: "À sua espera no seu portátil" },
        { name: "Avisos de encomendas", here: "1 de 3 Specs pronta", there: "1 de 3 Specs pronta" },
      ],
      stays: "Não vai para a nuvem",
      staying: ["Código", "Chaves", "Anexos"],
      caption: "Os seus projetos vão cifrados para a nuvem. Só se abrem nos computadores e telemóveis que deixar entrar.",
    },
    canTitle: "O que pode fazer",
    canBody: "Quem trabalha são sempre os seus computadores. A nuvem mantém-nos em dia.",
    can: [
      { title: "Ver o que faz cada computador", body: "Cada Spec diz que computador a constrói, em que passo vai e se está à sua espera. Cada missão diz onde trabalha o seu agente." },
      { title: "Continuar uma missão onde estiver", body: "Escolha “Continuar aqui” e escreva. As mensagens e a Spec dela vêm também, e o outro computador deixa de escrever nela. O que esse não tinha enviado para o repositório fica lá." },
      { title: "Pedir a outro computador que construa", body: "Lance uma Spec no portátil e deixe o computador do escritório construí-la, com os agentes dele. De onde estiver, pode pará-la, responder ao que pergunta e mandar entregá-la." },
      { title: "Acompanhar o trabalho pelo telemóvel", body: "No Companion também entra com a sua conta, e vê os seus projetos mesmo com os computadores desligados. Ative as notificações e os seus computadores avisam quando um agente está à sua espera ou uma Spec construída sozinha está pronta, mesmo com a app fechada." },
      { title: "Saber quanto gasta em todos os computadores", body: "Um projeto soma o que os seus computadores gastam nele e diz quanto foi em cada um. Os limites aplicam-se a cada computador em separado." },
      { title: "Preparar um computador novo de uma vez", body: "“Abrir tudo aqui” traz um perfil inteiro: os projetos abrem um a seguir ao outro e os que faltam são clonados do GitHub. Os que não estão no GitHub abre-os você, e o Specrails diz que programas e sessões faltam nesse computador." },
      { title: "Voltar ao que uma Spec dizia", body: "O histórico diz quem mudou o quê, quando e em que computador. Veja como estava e recupere o que ela pedia." },
    ],
    howTitle: "Como funciona",
    how: [
      { title: "Entre com o GitHub", body: "Em Definições ▸ Perfis. O GitHub só diz ao Specrails quem você é: não dá acesso aos seus repositórios. Crie um perfil, para o trabalho ou para casa, e mova para lá os projetos que quiser." },
      { title: "Guarde o código de recuperação", body: "Depois de dizer que já o guardou, não volta a aparecer. Abre os seus perfis se perder todos os computadores; sem ele, ninguém os pode recuperar, nem nós." },
      { title: "Deixe entrar os outros computadores e o telemóvel", body: "Entre com a sua conta também neles. Os dois ecrãs mostram letras: se forem as mesmas, deixe entrar. A partir daí, um telemóvel pode ler todos os seus perfis, e um computador também os pode alterar." },
      { title: "Decida o que cada computador aceita", body: "No início, nenhum faz o que outro lhe pede. Isso ativa-se no próprio computador que vai fazer o trabalho, e só para os que escolher." },
    ],
    keptTitle: "O que vai para a nuvem e o que não vai",
    goes: "Vai para a nuvem",
    goesNote: "Cifrado no seu computador antes de sair.",
    going: [
      "As suas Specs e cadeias, com o histórico e o andamento de cada construção",
      "As suas missões, com tudo o que nelas foi dito, incluindo o código que citam",
      "O que cada computador gasta, somado por dia",
      "As definições, regras e instruções de cada projeto. Os comandos de verificação vão tal como estão escritos: não ponha segredos neles",
      "As suas preferências da app, como o tema e os limites",
    ],
    stays: "Não vai para a nuvem",
    staysNote: "Nem sequer cifrado.",
    staying: [
      "O seu código. Continua a passar pelo Git, como sempre",
      "As chaves e as sessões do Claude, do Codex e dos seus outros fornecedores",
      "Os valores das variáveis de ambiente. Só vão os nomes",
      "Os ficheiros anexados. Dos de uma missão vão os nomes, e as imagens só passam, cifradas, quando o seu telemóvel as pede",
      "O que as suas verificações e provas mostram",
    ],
    sees: "O nosso servidor não consegue ler os seus projetos, nem sequer os nomes deles. O que vê é o seu nome no GitHub, como se chamam os seus computadores e telemóveis, qual está a trabalhar, quanto está guardado e quando algo muda, quando um pede algo a outro e que telemóveis recebem notificações.",
    leave: "Se retirar um computador ou um telemóvel, as chaves mudam: nada do que for escrito depois se abre nele. O código de recuperação também muda: guarde o novo. Pode apagar a conta quando quiser: o que a nuvem guarda é apagado, as cópias diárias esquecem-no em cerca de cinco semanas e os seus projetos continuam nos seus computadores. A política de privacidade diz o pouco que resta depois disso.",
    privacy: "Ler a política de privacidade",
    notTitle: "O que a nuvem não faz",
    not: [
      { title: "Construir na nuvem", body: "Quem trabalha são os seus computadores. Um computador desligado, em suspensão ou com o Specrails fechado não constrói nada nem envia notificações." },
      { title: "Integrar pull requests à distância", body: "Não pode pedir a outro computador que aceite um Intent, que integre um pull request, nem que mude uma definição, uma regra ou um limite. Do telemóvel, através da nuvem, também não. Mas as definições de um projeto de um perfil são as mesmas em todos os seus computadores: se mudar uma aqui, muda lá." },
      { title: "Partilhar com outras pessoas", body: "Um perfil junta os seus próprios computadores e telemóveis. Para trabalhar com outras pessoas continua a haver o Git." },
    ],
  },
  it: {
    title: "Inizia su un computer.",
    accent: "Continua su un altro.",
    body: "Accedi, scegli i tuoi progetti e aprili su ognuno dei tuoi computer: ci trovi le loro Spec, le missioni e le impostazioni, e li segui dal telefono. I tuoi progetti vengono cifrati prima di uscire, e possono leggerli solo i computer e i telefoni che fai entrare.",
    choice: "Decidi tu. Senza il cloud, i tuoi progetti restano sul tuo computer, senza alcun account.",
    soon: "In arrivo",
    invited: "Cloud, per ora, è solo su invito.",
    discover: "Scopri Cloud",
    film: "Guarda il filmato",
    figure: {
      laptop: "Il tuo portatile",
      office: "Il computer dell’ufficio",
      phone: "Il tuo telefono",
      phoneToo: "Anche sul tuo telefono",
      sealed: "Cifrato. Non possiamo leggerlo.",
      rows: [
        { name: "Ripetere un ordine", here: "In costruzione, passo 3 di 5", there: "In costruzione sul portatile" },
        { name: "Pagina dei resi", here: "Ti aspetta", there: "Ti aspetta sul portatile" },
        { name: "Avvisi sugli ordini", here: "1 Spec su 3 pronta", there: "1 Spec su 3 pronta" },
      ],
      stays: "Non va nel cloud",
      staying: ["Codice", "Chiavi", "Allegati"],
      caption: "I tuoi progetti vanno nel cloud cifrati. Si aprono solo sui computer e sui telefoni che fai entrare.",
    },
    canTitle: "Che cosa puoi fare",
    canBody: "A lavorare sono sempre i tuoi computer. Il cloud li tiene tutti aggiornati.",
    can: [
      { title: "Vedere che cosa fa ogni computer", body: "Ogni Spec dice quale computer la sta costruendo, a che passo è e se ti aspetta. Ogni missione dice dove sta lavorando il suo agente." },
      { title: "Continuare una missione dove sei", body: "Premi “Continua qui” e scrivi. I suoi messaggi e la sua Spec vengono con lei, e l’altro computer smette di scriverci. Quello che non aveva inviato al repository resta lì." },
      { title: "Chiedere a un altro computer di costruire", body: "Lancia una Spec dal portatile e falla costruire al computer dell’ufficio, con i suoi agenti. Da dove sei puoi fermarla, rispondere a ciò che chiede e farla consegnare." },
      { title: "Seguire il lavoro dal telefono", body: "Anche in Companion accedi con il tuo account, e vedi i tuoi progetti pure a computer spenti. Attiva le notifiche e i tuoi computer ti avvisano quando un agente ti aspetta o una Spec costruita da sola è pronta, anche ad app chiusa." },
      { title: "Sapere quanto spendi su tutti i computer", body: "Un progetto somma ciò che ci spendono i tuoi computer e dice quanto ha speso ognuno. I limiti contano separatamente su ogni computer." },
      { title: "Preparare un computer nuovo in un colpo solo", body: "“Apri tutto qui” porta un profilo intero: i suoi progetti si aprono uno dopo l’altro e quelli che mancano si clonano da GitHub. Quelli che non sono su GitHub li apri tu, e Specrails ti dice quali programmi e accessi mancano a quel computer." },
      { title: "Tornare a ciò che diceva una Spec", body: "La sua cronologia dice chi ha cambiato che cosa, quando e su quale computer. Guarda com’era e ripristina ciò che chiedeva." },
    ],
    howTitle: "Come funziona",
    how: [
      { title: "Accedi con GitHub", body: "In Impostazioni ▸ Profili. GitHub dice a Specrails soltanto chi sei: non dà accesso ai tuoi repository. Crea un profilo, per il lavoro o per casa, e spostaci i progetti che vuoi." },
      { title: "Conserva il codice di recupero", body: "Quando dici di averlo conservato, non viene più mostrato. Apre i tuoi profili se perdi tutti i computer; senza, nessuno può recuperarli, nemmeno noi." },
      { title: "Fai entrare gli altri computer e il telefono", body: "Accedi anche da lì. I due schermi mostrano delle lettere: se sono uguali, fai entrare il nuovo. Da quel momento può leggere tutti i tuoi profili e, se è un computer, anche modificarli." },
      { title: "Decidi che cosa accetta ogni computer", body: "All’inizio nessuno fa ciò che gli chiede un altro. Dai il permesso davanti al computer che farà il lavoro, e solo a quelli che scegli." },
    ],
    keptTitle: "Che cosa va nel cloud e che cosa no",
    goes: "Va nel cloud",
    goesNote: "Cifrato sul tuo computer prima di uscire.",
    going: [
      "Le tue Spec e le catene, con la cronologia e l’avanzamento della costruzione",
      "Le tue missioni, con tutto ciò che è stato detto, anche il codice che citano",
      "Quanto spende ogni computer, sommato per giorno",
      "Le impostazioni, le regole e le istruzioni di ogni progetto. I suoi comandi di verifica partono così come sono scritti: non metterci segreti",
      "Le tue preferenze nell’app, come il tema e i limiti",
    ],
    stays: "Non va nel cloud",
    staysNote: "Nemmeno cifrato.",
    staying: [
      "Il tuo codice. Continua a viaggiare con Git, come sempre",
      "Le chiavi e gli accessi di Claude, Codex e degli altri tuoi provider",
      "I valori delle variabili d’ambiente. Partono solo i nomi",
      "I file allegati. Di quelli di una missione partono i nomi, e le sue immagini passano soltanto, cifrate, quando il telefono le chiede",
      "Ciò che mostrano a schermo i tuoi controlli e le tue prove",
    ],
    sees: "Il nostro server non può leggere i tuoi progetti, nemmeno i loro nomi. Vede però il tuo nome su GitHub, come si chiamano i tuoi computer e telefoni, quale sta lavorando, quanto è conservato e quando qualcosa cambia, quando uno chiede qualcosa a un altro e quali telefoni ricevono notifiche.",
    leave: "Se rimuovi un computer o un telefono, le chiavi cambiano: nulla di ciò che viene scritto da quel momento si apre lì. Cambia anche il codice di recupero: conserva quello nuovo. Puoi eliminare l’account quando vuoi: ciò che conserva il cloud viene eliminato, le sue copie giornaliere lo dimenticano in circa cinque settimane e i tuoi progetti restano sui tuoi computer. L’informativa sulla privacy dice il poco che resta dopo.",
    privacy: "Leggi l’informativa sulla privacy",
    notTitle: "Che cosa non fa il cloud",
    not: [
      { title: "Costruire nel cloud", body: "A lavorare sono i tuoi computer. Uno spento, in sospensione o con Specrails chiuso non costruisce nulla e non invia notifiche." },
      { title: "Unire le pull request da lontano", body: "Non puoi chiedere a un altro computer di accettare un Intent, di unire una pull request, né di cambiare un’impostazione, una regola o un limite. Nemmeno dal telefono, attraverso il cloud. Ma le impostazioni di un progetto di un profilo sono le stesse su tutti i tuoi computer: se ne cambi una qui, cambia anche lì." },
      { title: "Condividere con altre persone", body: "Un profilo unisce i tuoi computer e i tuoi telefoni. Per lavorare con altri c’è sempre Git." },
    ],
  },
  zh: {
    title: "在一台电脑上开始，",
    accent: "在另一台上继续。",
    body: "登录，选择你的项目，再在你的每台电脑上打开：它们的 Spec、任务和设置就都在那里，你还可以用手机跟进。你的项目在离开电脑前都会加密，只有你允许进入的电脑和手机能读取。",
    choice: "用不用由你决定。不用云端时，你的项目都留在你的电脑上，也不需要账户。",
    soon: "即将推出",
    invited: "Cloud 目前仅限受邀用户使用。",
    discover: "了解 Cloud",
    film: "观看短片",
    figure: {
      laptop: "你的笔记本电脑",
      office: "办公室的电脑",
      phone: "你的手机",
      phoneToo: "手机上也能看到",
      sealed: "已加密，我们无法读取。",
      rows: [
        { name: "再次下单", here: "构建中，第 3 步，共 5 步", there: "正在笔记本上构建" },
        { name: "退货页面", here: "在等你", there: "在笔记本上等你" },
        { name: "订单通知", here: "3 个 Spec 中已有 1 个就绪", there: "3 个 Spec 中已有 1 个就绪" },
      ],
      stays: "不会放到云端",
      staying: ["代码", "密钥", "附件"],
      caption: "你的项目加密后才会放到云端，只能在你允许进入的电脑和手机上打开。",
    },
    canTitle: "你可以做什么",
    canBody: "干活的仍然是你的电脑，云端让它们保持同步。",
    can: [
      { title: "看看每台电脑在做什么", body: "每个 Spec 都会说明由哪台电脑构建、进行到哪一步、是否在等你。每个任务都会说明代理在哪里工作。" },
      { title: "在你所在的地方继续任务", body: "点击“在这里继续”，然后接着写。它的消息和 Spec 会一起过来，另一台电脑不再往里写。那台电脑还没有推送到仓库的内容会留在那里。" },
      { title: "让另一台电脑来构建", body: "在笔记本上启动一个 Spec，让办公室的电脑用它自己的代理来构建。你不用过去，就能让它停止、回答它的问题，并让它交付。" },
      { title: "用手机跟进工作", body: "你也可以在 Companion 中登录，电脑全都关机时也能查看你的项目。打开通知后，有代理在等你，或独自构建的 Spec 已就绪时，你的电脑会通知你，应用关闭时也一样。" },
      { title: "清楚所有电脑一共花了多少", body: "项目会汇总各台电脑在其中的支出，并说明每台花了多少。上限在每台电脑上分别计算。" },
      { title: "一次准备好一台新电脑", body: "点击“全部在这里打开”，整个配置档就会过来：其中的项目逐个打开，缺少的从 GitHub 克隆，不在 GitHub 上的由你自己打开。Specrails 还会告诉你那台电脑缺哪些程序、哪些还没有登录。" },
      { title: "回到 Spec 以前的内容", body: "历史记录会说明谁在什么时候、在哪台电脑上改了什么。看看它以前的样子，再恢复它当时的要求。" },
    ],
    howTitle: "工作原理",
    how: [
      { title: "使用 GitHub 登录", body: "在 设置 ▸ 配置档 中登录。GitHub 只告诉 Specrails 你是谁，不会让它访问你的仓库。新建一个配置档，比如工作用的或家里用的，再把你选的项目移进去。" },
      { title: "保存好恢复码", body: "你确认已经保存好之后，它就不会再显示。如果你失去了所有电脑，它可以打开你的配置档；没有它，谁也无法找回，包括我们。" },
      { title: "允许其他电脑和手机进入", body: "先在那边登录。两边的屏幕都会显示一些字母：如果一样，就允许进入。此后它可以读取你的所有配置档，如果是电脑，还可以更改它们。" },
      { title: "决定每台电脑接受什么", body: "起初，没有一台电脑会执行另一台的请求。要由你在负责干活的那台电脑上开启这项功能，而且只对你选的那些开启。" },
    ],
    keptTitle: "哪些内容会放到云端，哪些不会",
    goes: "会放到云端",
    goesNote: "离开电脑前先在本机加密。",
    going: [
      "你的 Spec 和链，连同它们的历史记录和构建进度",
      "你的任务，以及其中的全部消息，包括引用的代码",
      "每台电脑的支出，按天汇总",
      "每个项目的设置、规则和指令。验证命令会按原样上传，请勿在其中写入密钥",
      "你在应用中的偏好，例如主题和上限",
    ],
    stays: "不会放到云端",
    staysNote: "加密后也不会上传。",
    staying: [
      "你的代码。它仍像往常一样通过 Git 传递",
      "Claude、Codex 和其他提供商的密钥和登录信息",
      "环境变量的值。只上传名称",
      "附加的文件。任务中的文件会上传名称，其中的图片只在手机索取时加密传送，不会留存",
      "检查和证明输出的内容",
    ],
    sees: "我们的服务器无法读取你的项目，连名称也不行。它能看到你的 GitHub 名称、电脑和手机的名称、哪台电脑正在工作、存放了多少内容、何时发生变化、何时向彼此提出请求，以及哪些手机接收通知。",
    leave: "移除电脑或手机后，密钥会更换：此后写入的内容在那里都打不开。恢复码也会更换，请保存好新的。你可以随时删除账户：云端保存的内容会被删除，每日备份大约五周后也会清除，而你的项目仍留在你的电脑上。之后仍会留下的少量信息，请看隐私政策。",
    privacy: "阅读隐私政策",
    notTitle: "云端不做什么",
    not: [
      { title: "在云端构建", body: "干活的是你的电脑。电脑关机、休眠或 Specrails 已关闭时，不会构建，也不会发送通知。" },
      { title: "远程合并", body: "你不能让另一台电脑替你同意 Intent 或合并，也不能让它更改设置、规则或上限。从手机经由云端也不行。不过，配置档中项目的设置在你的所有电脑上都一样：在这里改了，那边也会变。" },
      { title: "与他人共享", body: "配置档连接的是你自己的电脑和手机。与他人协作仍然使用 Git。" },
    ],
  },
  ja: {
    title: "1台で始めて、",
    accent: "別の1台で続ける。",
    body: "サインインしてプロジェクトを選び、それぞれのコンピューターで開きます。Spec、ミッション、設定がそこにも揃い、スマートフォンからも見守れます。プロジェクトはコンピューターを出る前に暗号化され、読めるのはあなたが許可したコンピューターとスマートフォンだけです。",
    choice: "使うかどうかは自由です。クラウドを使わなければ、プロジェクトはあなたのコンピューターに残り、アカウントも要りません。",
    soon: "近日公開",
    invited: "Cloud は今のところ、招待された方のみ利用できます。",
    discover: "Cloud を知る",
    film: "映像を見る",
    figure: {
      laptop: "ノートパソコン",
      office: "オフィスのコンピューター",
      phone: "スマートフォン",
      phoneToo: "スマートフォンからも",
      sealed: "暗号化済み。私たちには読めません。",
      rows: [
        { name: "再注文", here: "実装中、ステップ3/5", there: "ノートパソコンで実装中" },
        { name: "返品ページ", here: "あなたを待っています", there: "ノートパソコンであなたを待っています" },
        { name: "注文通知", here: "3件の Spec のうち1件が準備完了", there: "3件の Spec のうち1件が準備完了" },
      ],
      stays: "クラウドに入らない",
      staying: ["コード", "キー", "添付ファイル"],
      caption: "プロジェクトは暗号化されてからクラウドに入ります。開けるのは、あなたが許可したコンピューターとスマートフォンだけです。",
    },
    canTitle: "できること",
    canBody: "作業をするのは、これまでどおりあなたのコンピューターです。クラウドがそれらを同じ状態に保ちます。",
    can: [
      { title: "それぞれのコンピューターの様子を見る", body: "どのコンピューターが Spec を実装しているか、どのステップか、あなたを待っているかが、Spec ごとに分かります。ミッションでは、エージェントがどこで作業しているかが分かります。" },
      { title: "今いる場所でミッションを続ける", body: "「ここで続ける」を押して、書くだけです。メッセージと Spec も一緒に移り、もう一方のコンピューターはこのミッションに書き込まなくなります。リポジトリにプッシュしていなかったものは、そのコンピューターに残ります。" },
      { title: "別のコンピューターに実装を頼む", body: "ノートパソコンから Spec を開始し、オフィスのコンピューターのエージェントに実装させます。今いる場所から、停止も、質問への回答も、納品の依頼もできます。" },
      { title: "スマートフォンで見守る", body: "Companion でもサインインでき、コンピューターの電源が切れていてもプロジェクトを見られます。通知をオンにすると、エージェントがあなたを待っているときや、単独で実装した Spec の準備ができたときに、アプリを閉じていてもコンピューターが知らせます。" },
      { title: "全部でいくら使ったかを知る", body: "プロジェクトでは、各コンピューターの支出を合計し、それぞれいくら使ったかも示します。上限はコンピューターごとに別々に数えられます。" },
      { title: "新しいコンピューターを一度に整える", body: "「すべてここで開く」でプロファイルを丸ごと開けます。プロジェクトを一つずつ開き、足りないものは GitHub からクローンします。GitHub にないものは自分で開きます。そのコンピューターに足りないプログラムや、済んでいないサインインも知らせます。" },
      { title: "Spec を以前の内容に戻す", body: "誰が、いつ、どのコンピューターで何を変えたかが履歴で分かります。以前の内容を見て、そのときの要件に戻せます。" },
    ],
    howTitle: "しくみ",
    how: [
      { title: "GitHub でサインインする", body: "設定 ▸ プロファイル から行います。GitHub が Specrails に伝えるのは、あなたが誰かということだけで、リポジトリへのアクセス権は渡しません。仕事用や自宅用のプロファイルを作り、選んだプロジェクトを移します。" },
      { title: "回復コードを保管する", body: "保管したことを伝えると、もう表示されません。すべてのコンピューターを失っても、これでプロファイルを開けます。これがないと、私たちを含め誰にも復元できません。" },
      { title: "ほかのコンピューターとスマートフォンを許可する", body: "そちらでもサインインします。両方の画面に文字が表示されるので、同じなら許可します。それからは、すべてのプロファイルをそこで読めるようになり、コンピューターなら変更もできます。" },
      { title: "各コンピューターが受け付けるものを決める", body: "最初は、どのコンピューターも、別のコンピューターから頼まれたことを行いません。作業をするコンピューターの前で、選んだ相手だけをオンにします。" },
    ],
    keptTitle: "何がクラウドに入り、何が入らないか",
    goes: "クラウドに入るもの",
    goesNote: "コンピューターを出る前に、そこで暗号化されます。",
    going: [
      "Spec とチェーン、その履歴と実装の進み具合",
      "ミッションと、そこで交わされたすべてのメッセージ。引用されたコードも含みます",
      "各コンピューターの支出（日ごとの合計）",
      "各プロジェクトの設定、ルール、指示。検証コマンドは書かれているとおりに送られるため、シークレットを書かないでください",
      "テーマや上限など、アプリの設定",
    ],
    stays: "クラウドに入らないもの",
    staysNote: "暗号化しても送られません。",
    staying: [
      "あなたのコード。これまでどおり Git でやり取りします",
      "Claude、Codex、そのほかのプロバイダーのキーとサインイン情報",
      "環境変数の値。送られるのは名前だけです",
      "添付ファイル。ミッションに添付したものは名前が送られ、画像はスマートフォンが求めたときに暗号化されて通過するだけです",
      "チェックや証明が出力した内容",
    ],
    sees: "私たちのサーバーは、あなたのプロジェクトを読めません。名前さえ読めません。見えるのは、あなたの GitHub の名前、コンピューターとスマートフォンの名前、どれが作業中か、保管している量、いつ変わったか、互いにいつ何かを頼んだか、そしてどのスマートフォンが通知を受け取るかです。",
    leave: "コンピューターやスマートフォンを外すと鍵が変わり、それ以降に書かれたものはそこでは開けません。回復コードも変わるので、新しいものを保管してください。アカウントはいつでも削除できます。クラウドが保管しているものは削除され、毎日のバックアップからも約5週間で消え、プロジェクトはあなたのコンピューターに残ります。その後もわずかに残るものについては、プライバシーポリシーをご覧ください。",
    privacy: "プライバシーポリシーを読む",
    notTitle: "クラウドがしないこと",
    not: [
      { title: "クラウドで実装する", body: "作業をするのはあなたのコンピューターです。電源が切れている、スリープ中、または Specrails を閉じているコンピューターは、何も実装せず、通知も送りません。" },
      { title: "離れた場所からマージする", body: "別のコンピューターに、Intent の承認やマージ、設定・ルール・上限の変更を頼むことはできません。クラウド経由のスマートフォンからも同じです。ただし、プロファイルにあるプロジェクトの設定は、すべてのコンピューターで共通です。ここで変えると、ほかのコンピューターでも変わります。" },
      { title: "ほかの人と共有する", body: "プロファイルがつなぐのは、あなた自身のコンピューターとスマートフォンです。ほかの人との共同作業には、これまでどおり Git を使います。" },
    ],
  },
};
