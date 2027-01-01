import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { useSeo } from "@/hooks/useSeo";
import { useI18n } from "@/lib/i18n";

/** A paragraph, or the items of a list. */
type Block = string | string[];

interface PrivacyCopy {
  title: string;
  intro: string;
  updated: string;
  sections: [title: string, body: string][];
  cloud: {
    title: string;
    intro: string;
    parts: [title: string, blocks: Block[]][];
  };
  contact: string;
}

const COPY: Record<"en" | "es", PrivacyCopy> = {
  en: {
    title: "Privacy Policy",
    intro:
      "Specrails keeps the development workspace on your computer. Some features connect to external services; this page explains the data involved. Specrails Cloud, which is optional, also keeps an encrypted copy of the projects you put in it.",
    updated: "Last updated: January 1, 2027",
    sections: [
      [
        "Local workspace and device storage",
        "Desktop stores projects, mission history, Specs, build results and process logs on your computer. Companion stores a paired Desktop identity, device credentials and cached read responses locally. What you write on it to your agents is kept there too, not encrypted, until it is sent or you unpair the phone. Native builds use the platform keychain or keystore for credentials; the web app uses WebCrypto-backed browser storage. Cached project data also uses local preferences or browser storage.",
      ],
      [
        "Companion connections",
        "A paired Companion connects to its Desktop using WebRTC. Pairing uses a QR code or a short code. Pairing with the short code and reconnecting use a signaling mailbox hosted at specrails.dev to exchange connection descriptions, including network candidates and device identifiers. Mailbox payloads expire after 60 seconds. Mission and project traffic travels over the encrypted peer connection, not through that mailbox. That Desktop must remain running and reachable; connecting from every network is not guaranteed. The web app at specrails.dev/companion-app loads its engine and some fonts from Google (gstatic.com) and, to scan a QR code, a reader from unpkg.com; both receive those requests, with your internet address. The Companion at companion.specrails.dev can also sign in to Specrails Cloud, and then it needs no paired Desktop: see Specrails Cloud below.",
      ],
      [
        "AI providers and integrations",
        "The coding providers you configure receive prompts and context needed for their work, subject to their own services and policies. Enabled integrations such as GitHub or Jira make requests to those services. Desktop can retain provider outputs in conversation history and execution logs. Local-first does not mean that model inference or all network activity stays on your computer.",
      ],
      [
        "This website",
        "The public website loads Plausible Analytics and fonts from Google Fonts. Those services receive the requests needed to serve their resources; website hosting also processes HTTP requests. Downloads, release information, updates and Companion signaling require network requests. The website and the installed apps have different data flows.",
      ],
      [
        "Camera and pairing",
        "Companion requests camera access for scanning pairing QR codes. Pairing grants control to a specific device. Review its project permissions in Desktop and revoke the device when it should no longer connect.",
      ],
      [
        "Your controls",
        "You can unpair Companion, revoke paired devices in Desktop and clear the app’s browser storage. Review and remove local workspace history through the relevant app features. Credentials and cached project content are separate categories: clearing only a credential does not mean that every cached file or browser record has been erased. Unpairing a phone does not remove it from Specrails Cloud, nor the other way round: if you use both, do both.",
      ],
    ],
    cloud: {
      title: "Specrails Cloud",
      intro:
        "Specrails Cloud is optional. It keeps the projects you choose the same on all your computers and shows them on your phone. Nothing is sent to it until you sign in, and a project only goes there when you put it in a profile.",
      parts: [
        [
          "What is sent and kept",
          [
            [
              "Your GitHub user name and account number, only to know who you are. Specrails asks GitHub for no permission and drops GitHub’s token at once.",
              "The name, system and kind of your computers and phones, their public keys, when they came in and when they were last seen. A computer starts with the name it has in its system; you can change it in the app.",
              "The name of each project and the addresses of its repositories; your Specs and how their builds go; your missions, with everything said in them; your settings, and what each computer spends per day. They may quote your code. All of it is encrypted before leaving your computer, with keys the server does not have.",
              "Those keys, each copy locked so that only one of your computers or phones, or your recovery code, can open it. The recovery code itself is never sent.",
              "What your computers and phones ask each other, encrypted for the one that receives it.",
              "The pictures of a mission, only when your phone asks for them or sends them with a message. They pass encrypted from one to the other and are erased when they arrive, or within the hour. They are not in the daily copy.",
              "If you turn on notices on a phone, what your computers need to send them: for each computer, where and how; and permissions for the next 41 days, each good for about a day. All of it is encrypted, and the server can open none of it.",
            ],
            "Your repositories, the other files attached to a mission or a Spec and the values of environment variables are not sent. The names of a mission’s files and of the variables are, and so is whatever you write in a message, a Spec or an instruction: keep passwords and keys out of them.",
            "The phone keeps its copy encrypted in the browser. What you write there to your agents is kept on it too, not encrypted, until it reaches your computer. Signing out erases both.",
          ],
        ],
        [
          "What the server sees",
          [
            "The server cannot read the names of your projects or anything written in them. It does see:",
            [
              "How many profiles you have, how many pieces each one holds, their size, when they change and which computer changed them.",
              "Whether there is a recovery code, and which computer made it.",
              "Which computer is working on something, but not on what.",
              "When one of your computers or phones asks another for something: which ones, when, its size, whether it is urgent and whether it was answered.",
              "Which phones have notices on, from which computers, when a phone renews its permissions and for which days.",
            ],
            "It does not see the notices, and nobody tells it when one is sent: they do not go through it. It can guess when some of them go out, such as the first one of a day, because the computer that sends them then changes one of its encrypted pieces.",
          ],
        ],
        [
          "When your phone and your computer talk directly",
          [
            "While Companion is open and one of your computers that accepts what it asks is on, the two can find each other through the service, with encrypted messages that it cannot read, and then talk directly over an encrypted connection. What goes over it does not pass through the service. When it is not possible, or it ends, everything goes on through the service.",
            "To find each other, each one asks a public server of Cloudflare, stun.cloudflare.com, which internet address it has. Cloudflare sees that address and when it is asked. It is not told who you are or what you use it for, and nothing of your projects goes through it.",
            "Your phone and your computer are then told the address of each other. When the connection ends, the computer erases it and only notes whether it worked and how long it took.",
          ],
        ],
        [
          "Notices on your phone",
          [
            "They are off until you turn them on in Companion, on the phone. Then your computers tell it, even with the app closed, when an agent needs you, when one answers what you wrote from the phone, and when a Spec stops or one built alone is ready.",
            "Each notice goes straight from your computer, encrypted for that phone, to the company that delivers the notices of its browser: Apple, Google or Mozilla. That company sees that it comes from Specrails, the internet address of your computer, when it is sent, to which phone and which ones are about the same thing, but not what they say. It may keep one for up to 12 hours while the phone is off.",
            "The phone shows them with the screen locked too, so they name nothing unless you choose to have names in them.",
          ],
        ],
        [
          "What it is for",
          [
            "It is used to keep your computers in step, to carry what they ask each other, to show your projects on your phone and, if you turn on notices, so that your computers can send them. It is not sold and not used for advertising. There are no analytics in the service.",
          ],
        ],
        [
          "Where it is",
          [
            "The service runs on a server of Hostinger in Manchester, United Kingdom. You sign in with GitHub, and while you do, the service leaves one cookie in your browser, for ten minutes at most.",
            "To stop abuse, the service counts for some minutes how often somebody signs in, or asks for something, from the same internet address. The address is only in memory and goes when the server restarts, at the latest: Specrails does not write it down. Hostinger keeps its own access logs.",
          ],
        ],
        [
          "For how long",
          [
            [
              "Your account and what is in it: while you have the account. An empty account may be deleted to make room when nobody has used it for thirty days, or from an hour after it was created if no computer or phone is signed in to it.",
              "What your computers and phones ask each other: eight days. What is older is deleted little by little, each time one of them asks for something.",
              "What your computers need to send notices to a phone: until you turn them off there, or that phone signs out or is removed. What is for one computer also goes when you remove that computer.",
              "A computer or phone you removed: its name, system, public key and dates stay in the account, so that what it was doing still shows its name. They go with the account.",
              "The daily copies of the database: about five weeks. What you delete takes that long to leave them.",
              "Hostinger also makes its own copies. It says that it keeps the daily ones for seven days and the weekly ones for six weeks.",
              "After you delete the account: the random number it had here and the date, to delete it again if the service ever goes back to a copy. Nobody deletes that line, but it leads to nobody once the copies are gone. If your GitHub account was invited or blocked by hand, its number also stays in the settings of the service until that is changed.",
            ],
          ],
        ],
        [
          "What you can do",
          [
            [
              "See in the app everything in your profiles, and which computers and phones can read it.",
              "Remove a computer or a phone, or delete a profile, in Settings ▸ Profiles in Desktop.",
              "Turn the notices of a phone on or off, and choose which computers send them and whether they carry names, in Settings ▸ Cloud ▸ Notices in Companion. On each computer you can also stop the ones it sends to a phone, in Settings ▸ Profiles in Desktop.",
              "Delete the whole account, also in Settings ▸ Profiles in Desktop. Everything kept in the service goes for good, except what is explained above. What is on your computers stays.",
              "Remove Specrails from the authorized apps in your GitHub settings. That alone does not delete your account in Specrails Cloud.",
            ],
            "If you no longer have any computer that can get in, nor the recovery code, write to info@specrails.dev.",
          ],
        ],
        [
          "Who is responsible, and your rights",
          [
            "Javier Pulido is responsible for this data and answers at info@specrails.dev. It is used to give you the service you ask for when you sign in, and to keep that service safe.",
            "You can ask for a copy of your data, to have it corrected or deleted, to limit or object to its use, or to take it elsewhere. What is encrypted can only be read on your own computers and phones. You can also complain to the data protection authority of your country; in Spain, the Agencia Española de Protección de Datos.",
          ],
        ],
        [
          "What encryption does not protect",
          [
            "Whoever has an unlocked computer or phone of yours can read what you can read there, and ask your computers for what you let it ask. One that you remove keeps what it had already received. The notices of a phone can be seen by whoever has it in their hand, without unlocking it.",
            "A computer that you remove stops sending notices. If somebody tampered with it, it could go on until you open Companion on that phone: for up to a day, or for about 41 days with the help of whoever runs the server, and longer if the server also hid from the phone that you removed it. Turning off that computer’s notices in Companion ends it in any case. What it had sent may appear later, if the phone was off.",
            "The keys of your profiles are in a file of the .specrails folder of each computer, and that file is not encrypted. The recovery code is in it too until you say you have saved it. Whoever has a copy of that folder, such as a backup, can read your profiles until you remove that computer.",
            "On the phone you also trust the page that serves the app, companion.specrails.dev. Whoever managed to change that page could read what your phone reads, and ask for what it can ask.",
          ],
        ],
        [
          "If you lose your computers",
          [
            "If you lose every computer and the recovery code, nobody can open on a new one what the service keeps, not even Specrails. Create the code in Settings ▸ Profiles and keep it where you keep your passwords.",
          ],
        ],
      ],
    },
    contact:
      "For questions about these data flows, a correction, or an account you can no longer get into, write to",
  },
  es: {
    title: "Política de privacidad",
    intro:
      "Specrails mantiene el espacio de desarrollo en tu ordenador. Algunas funciones se conectan a servicios externos; aquí explicamos los datos que intervienen. Specrails Cloud, que es opcional, guarda además una copia cifrada de los proyectos que pongas en él.",
    updated: "Última actualización: 1 de enero de 2027",
    sections: [
      [
        "Espacio local y almacenamiento del dispositivo",
        "Desktop guarda proyectos, historial de misiones, Specs, resultados y logs de procesos en tu ordenador. Companion conserva localmente la identidad del Desktop emparejado, credenciales del dispositivo y respuestas de lectura en caché. Lo que escribes en él a tus agentes también se queda ahí, sin cifrar, hasta que se envía o desemparejas el móvil. Las versiones nativas usan el llavero del sistema para credenciales; la web usa almacenamiento del navegador respaldado por WebCrypto. Los datos de proyectos en caché también usan preferencias locales o almacenamiento del navegador.",
      ],
      [
        "Conexiones de Companion",
        "Un Companion emparejado se conecta a su Desktop mediante WebRTC. Para emparejarlo se usa un QR o un código corto. El código corto y la reconexión utilizan un buzón de señalización en specrails.dev para intercambiar descripciones de conexión, incluidos candidatos de red e identificadores de dispositivo. Estos mensajes caducan a los 60 segundos. El tráfico de misiones y proyectos viaja por la conexión cifrada entre dispositivos, no por ese buzón. Ese Desktop debe seguir ejecutándose y ser accesible; no se garantiza la conexión desde cualquier red. La aplicación web de specrails.dev/companion-app carga su motor y algunas tipografías de Google (gstatic.com) y, para escanear un QR, un lector de unpkg.com; ambos reciben esas peticiones, con tu dirección de internet. El Companion de companion.specrails.dev también puede entrar en Specrails Cloud, y entonces no necesita un Desktop emparejado: lo explicamos más abajo, en Specrails Cloud.",
      ],
      [
        "Proveedores de IA e integraciones",
        "Los proveedores que configures reciben los prompts y el contexto necesarios para trabajar, según sus servicios y políticas. Las integraciones activadas, como GitHub o Jira, realizan peticiones a esos servicios. Desktop puede conservar las respuestas en el historial y los logs. Que el espacio sea local no significa que la inferencia o toda la actividad de red permanezcan en tu ordenador.",
      ],
      [
        "Esta web",
        "La web pública carga Plausible Analytics y tipografías de Google Fonts. Esos servicios reciben las peticiones necesarias para servir sus recursos; el alojamiento también procesa peticiones HTTP. Las descargas, la información de versiones, las actualizaciones y la señalización de Companion requieren red. La web y las aplicaciones instaladas tienen flujos de datos distintos.",
      ],
      [
        "Cámara y emparejamiento",
        "Companion solicita acceso a la cámara para leer los QR de emparejamiento. Al emparejar se concede acceso a un dispositivo concreto. Revisa sus permisos de proyectos en Desktop y revócalo cuando ya no deba conectarse.",
      ],
      [
        "Tus controles",
        "Puedes desemparejar Companion, revocar dispositivos en Desktop y borrar el almacenamiento del navegador. Revisa y elimina el historial local mediante las funciones correspondientes. Las credenciales y el contenido en caché son categorías distintas: eliminar una credencial no significa que se hayan borrado todos los archivos o registros del navegador. Desemparejar un móvil no lo quita de Specrails Cloud, ni al revés: si usas las dos cosas, haz las dos.",
      ],
    ],
    cloud: {
      title: "Specrails Cloud",
      intro:
        "Specrails Cloud es opcional. Mantiene iguales en todos tus ordenadores los proyectos que elijas y te los enseña en el móvil. No se le envía nada hasta que entres con tu cuenta, y un proyecto solo va allí cuando lo pones en un perfil.",
      parts: [
        [
          "Qué se envía y se guarda",
          [
            [
              "Tu nombre de usuario y tu número de cuenta de GitHub, solo para saber quién eres. Specrails no pide ningún permiso a GitHub y descarta su token al momento.",
              "El nombre, el sistema y el tipo de tus ordenadores y móviles, sus claves públicas, cuándo entraron y cuándo se vieron por última vez. Un ordenador empieza con el nombre que tiene en su sistema; puedes cambiarlo en la app.",
              "El nombre de cada proyecto y las direcciones de sus repositorios; tus Specs y cómo va su construcción; tus misiones, con todo lo que se ha dicho en ellas; tus ajustes, y lo que gasta cada ordenador por día. Pueden citar tu código. Todo se cifra antes de salir de tu ordenador, con claves que el servidor no tiene.",
              "Esas claves, cada copia cerrada para que solo pueda abrirla uno de tus ordenadores o móviles, o tu código de recuperación. El código de recuperación nunca se envía.",
              "Lo que tus ordenadores y móviles se piden entre sí, cifrado para el que lo recibe.",
              "Las imágenes de una misión, solo cuando tu móvil las pide o las manda con un mensaje. Pasan cifradas de uno a otro y se borran al llegar o, como mucho, en una hora. No van en la copia diaria.",
              "Si activas los avisos en un móvil, lo que tus ordenadores necesitan para enviarlos: para cada ordenador, adónde y cómo; y permisos para los próximos 41 días, cada uno válido durante un día, más o menos. Todo está cifrado, y el servidor no puede abrir nada de ello.",
            ],
            "Tus repositorios, los demás archivos adjuntos a una misión o a una Spec y los valores de las variables de entorno no se envían. Los nombres de los archivos de una misión y de las variables sí, y también lo que escribas en un mensaje, en una Spec o en unas instrucciones: no pongas en ellos contraseñas ni claves.",
            "El móvil guarda su copia cifrada en el navegador. Lo que escribes en él a tus agentes también se queda ahí, sin cifrar, hasta que llega a tu ordenador. Al cerrar sesión se borra todo.",
          ],
        ],
        [
          "Qué ve el servidor",
          [
            "El servidor no puede leer los nombres de tus proyectos ni nada de lo que hay escrito en ellos. Sí ve:",
            [
              "Cuántos perfiles tienes, cuántas piezas hay en cada uno, su tamaño, cuándo cambian y qué ordenador las cambió.",
              "Si hay un código de recuperación, y qué ordenador lo creó.",
              "Qué ordenador está trabajando en algo, pero no en qué.",
              "Cuándo uno de tus ordenadores o móviles le pide algo a otro: cuáles son, a qué hora, su tamaño, si es urgente y si tuvo respuesta.",
              "Qué móviles tienen los avisos activados, de qué ordenadores, cuándo renueva un móvil sus permisos y para qué días.",
            ],
            "No ve los avisos, y nadie le dice cuándo sale uno: no pasan por él. Puede deducir cuándo salen algunos, como el primero del día, porque el ordenador que los envía cambia entonces una de sus piezas cifradas.",
          ],
        ],
        [
          "Cuando el móvil y el ordenador hablan directamente",
          [
            "Mientras Companion está abierta y está encendido uno de tus ordenadores que acepta lo que le pide, los dos pueden encontrarse a través del servicio, con mensajes cifrados que él no puede leer, y hablar luego directamente por una conexión cifrada. Lo que va por ella no pasa por el servicio. Si no es posible, o se corta, todo sigue a través del servicio.",
            "Para encontrarse, cada uno pregunta a un servidor público de Cloudflare, stun.cloudflare.com, qué dirección de internet tiene. Cloudflare ve esa dirección y cuándo se le pregunta. No se le dice quién eres ni para qué es, y nada de tus proyectos pasa por él.",
            "El móvil y el ordenador reciben entonces la dirección del otro. Cuando la conexión acaba, el ordenador la borra y solo apunta si funcionó y cuánto tardó.",
          ],
        ],
        [
          "Avisos en el móvil",
          [
            "Están desactivados hasta que los actives en Companion, en el móvil. Entonces tus ordenadores le avisan, también con la app cerrada, cuando un agente te necesita, cuando uno contesta a lo que le escribiste desde el móvil, y cuando una Spec se para o una construida sola está lista.",
            "Cada aviso va directamente desde tu ordenador, cifrado para ese móvil, a la empresa que entrega los avisos de su navegador: Apple, Google o Mozilla. Esa empresa ve que viene de Specrails, la dirección de internet de tu ordenador, cuándo se envía, a qué móvil y cuáles tratan de lo mismo, pero no lo que dicen. Puede guardar uno hasta 12 horas mientras el móvil está apagado.",
            "El móvil los muestra también con la pantalla bloqueada, así que no nombran nada, salvo que elijas que lleven nombres.",
          ],
        ],
        [
          "Para qué se usa",
          [
            "Se usa para que tus ordenadores vayan a la par, para llevar lo que se piden entre sí, para enseñarte tus proyectos en el móvil y, si activas los avisos, para que tus ordenadores puedan enviarlos. No se vende ni se usa para publicidad. En el servicio no hay analítica.",
          ],
        ],
        [
          "Dónde está",
          [
            "El servicio funciona en un servidor de Hostinger en Mánchester, Reino Unido. Entras con GitHub y, mientras lo haces, el servicio deja una cookie en tu navegador, durante diez minutos como mucho.",
            "Para frenar abusos, el servicio cuenta durante unos minutos cuántas veces se entra, o se le pide algo, desde la misma dirección de internet. Esa dirección solo está en memoria y desaparece, como muy tarde, cuando el servidor se reinicia: Specrails no la anota. Hostinger lleva sus propios registros de acceso.",
          ],
        ],
        [
          "Durante cuánto tiempo",
          [
            [
              "Tu cuenta y lo que hay en ella: mientras tengas la cuenta. Una cuenta vacía puede borrarse para dejar sitio cuando nadie la ha usado en treinta días, o desde una hora después de crearse si ningún ordenador ni móvil tiene la sesión iniciada en ella.",
              "Lo que tus ordenadores y móviles se piden entre sí: ocho días. Lo más antiguo se va borrando poco a poco, cada vez que uno de ellos pide algo.",
              "Lo que tus ordenadores necesitan para enviar avisos a un móvil: hasta que los desactives en él, o ese móvil cierre sesión, o lo quites. Lo que es para un ordenador se va también cuando quitas ese ordenador.",
              "Un ordenador o móvil que has quitado: su nombre, su sistema, su clave pública y sus fechas siguen en la cuenta, para que lo que estaba haciendo siga mostrando su nombre. Se van con la cuenta.",
              "Las copias diarias de la base de datos: unas cinco semanas. Lo que borras tarda ese tiempo en salir de ellas.",
              "Hostinger también hace sus propias copias. Dice que guarda las diarias siete días y las semanales seis semanas.",
              "Después de borrar la cuenta: el número aleatorio que tenía aquí y la fecha, para volver a borrarla si el servicio vuelve alguna vez a una copia. Esa línea no se borra, pero no lleva a nadie cuando ya no quedan copias. Si tu cuenta de GitHub se invitó o se bloqueó a mano, su número también sigue en los ajustes del servicio hasta que eso cambie.",
            ],
          ],
        ],
        [
          "Qué puedes hacer",
          [
            [
              "Ver en la app todo lo que hay en tus perfiles, y qué ordenadores y móviles pueden leerlo.",
              "Quitar un ordenador o un móvil, o borrar un perfil, en Ajustes ▸ Perfiles de Desktop.",
              "Activar o desactivar los avisos de un móvil, y elegir qué ordenadores los envían y si llevan nombres, en Ajustes ▸ Nube ▸ Avisos de Companion. En cada ordenador también puedes parar los que envía a un móvil, en Ajustes ▸ Perfiles de Desktop.",
              "Borrar la cuenta entera, también en Ajustes ▸ Perfiles de Desktop. Todo lo que guarda el servicio se borra para siempre, salvo lo que se explica arriba. Lo que hay en tus ordenadores se queda.",
              "Quitar Specrails de las aplicaciones autorizadas en los ajustes de GitHub. Eso, por sí solo, no borra tu cuenta de Specrails Cloud.",
            ],
            "Si ya no tienes ningún ordenador que pueda entrar, ni el código de recuperación, escribe a info@specrails.dev.",
          ],
        ],
        [
          "Quién responde y qué derechos tienes",
          [
            "El responsable de estos datos es Javier Pulido, que contesta en info@specrails.dev. Se usan para darte el servicio que pides al entrar con tu cuenta y para mantenerlo seguro.",
            "Puedes pedir una copia de tus datos, que se corrijan o se borren, que se limite su uso, oponerte a él o llevártelos a otro sitio. Lo que está cifrado solo se puede leer en tus ordenadores y móviles. También puedes reclamar ante la autoridad de protección de datos de tu país; en España, la Agencia Española de Protección de Datos.",
          ],
        ],
        [
          "Qué no protege el cifrado",
          [
            "Quien tenga un ordenador o un móvil tuyo desbloqueado puede leer lo que tú lees en él, y pedir a tus ordenadores lo que le dejes pedir. Uno que quites conserva lo que ya había recibido. Los avisos de un móvil puede verlos quien lo tenga en la mano, sin desbloquearlo.",
            "Un ordenador que quitas deja de enviar avisos. Si alguien lo manipulara, podría seguir hasta que abras Companion en ese móvil: un día como mucho, o unos 41 días con la ayuda de quien lleva el servidor, y más si el servidor también le ocultara al móvil que lo has quitado. Desactivar en Companion los avisos de ese ordenador lo corta en cualquier caso. Lo que ya hubiera enviado puede salir más tarde, si el móvil estaba apagado.",
            "Las claves de tus perfiles están en un archivo de la carpeta .specrails de cada ordenador, y ese archivo no está cifrado. También está en él el código de recuperación hasta que digas que lo has guardado. Quien tenga una copia de esa carpeta, como una copia de seguridad, puede leer tus perfiles hasta que quites ese ordenador.",
            "En el móvil confías también en la página que sirve la app, companion.specrails.dev. Quien consiguiera cambiar esa página podría leer lo que lee tu móvil, y pedir lo que él puede pedir.",
          ],
        ],
        [
          "Si pierdes tus ordenadores",
          [
            "Si pierdes todos los ordenadores y el código de recuperación, nadie puede abrir en uno nuevo lo que guarda el servicio, ni siquiera Specrails. Crea el código en Ajustes ▸ Perfiles y guárdalo donde guardas tus contraseñas.",
          ],
        ],
      ],
    },
    contact:
      "Si tienes preguntas sobre estos flujos de datos, quieres pedir una corrección o ya no puedes entrar en tu cuenta, escribe a",
  },
};
const fallbackNotice = {
  en: "",
  es: "",
  fr: "Cette page est disponible en anglais.",
  de: "Diese Seite ist auf Englisch verfügbar.",
  pt: "Esta página está disponível em inglês.",
  it: "Questa pagina è disponibile in inglese.",
  zh: "本页目前提供英文版本。",
  ja: "このページは現在英語で提供されています。",
};

export default function PrivacyPage() {
  const { languageId } = useI18n();
  const resolvedLanguage = languageId === "es" ? "es" : "en";
  const copy = COPY[resolvedLanguage];
  useSeo({
    title: `${copy.title} — Specrails`,
    description: copy.intro,
    canonical: "https://specrails.dev/privacy",
  });
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-6 pb-24 pt-32">
        {fallbackNotice[languageId] && (
          <p className="mb-6 rounded-lg border border-border bg-surface-1 p-3 text-sm text-muted-foreground">
            {fallbackNotice[languageId]}
          </p>
        )}
        <article lang={resolvedLanguage}>
          <h1 className="text-4xl font-semibold tracking-tight">{copy.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{copy.updated}</p>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            {copy.intro}
          </p>
          <div className="mt-12 space-y-10">
            {copy.sections.map(([title, body]) => (
              <section key={title}>
                <h2 className="text-xl font-semibold">{title}</h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </section>
            ))}
            <section aria-labelledby="cloud">
              <h2 id="cloud" className="text-xl font-semibold">
                {copy.cloud.title}
              </h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {copy.cloud.intro}
              </p>
              {copy.cloud.parts.map(([title, blocks]) => (
                <div key={title} className="mt-8">
                  <h3 className="font-semibold">{title}</h3>
                  {blocks.map((block) =>
                    typeof block === "string" ? (
                      <p
                        key={block}
                        className="mt-3 leading-relaxed text-muted-foreground"
                      >
                        {block}
                      </p>
                    ) : (
                      <ul
                        key={block[0]}
                        className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground"
                      >
                        {block.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ),
                  )}
                </div>
              ))}
            </section>
          </div>
          <p className="mt-10 leading-relaxed text-muted-foreground">
            {copy.contact}{" "}
            <a
              href="mailto:info@specrails.dev"
              className="text-brand-cyan underline underline-offset-4"
            >
              info@specrails.dev
            </a>
            .
          </p>
        </article>
      </main>
      <FooterSection />
    </div>
  );
}
