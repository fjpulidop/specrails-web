<!-- guide-revision: desktop-4 -->

# Le compagnon mobile {#mobile-companion}

Suivez vos missions sur mobile avec Companion.

La PWA 1.0.1+5 et Desktop 4.0.0 ont des commandes différentes. Utilisez celles que vos droits et les deux versions autorisent. Enregistrez les Specs, gérez les chaînes, reprenez le travail et fusionnez sur Desktop. Après reconnexion, vérifiez la réception avant de renvoyer.

## Avant de commencer

- **Utilisez le dernier Specrails Desktop.** L'app a besoin d'un Desktop récent. Avec une version plus ancienne, elle affiche **Mettez à jour Specrails Desktop** : mettez Desktop à jour (**Paramètres ▸ Mises à jour**), puis vérifiez à nouveau.
- **Ouvrez l'app.** Sur votre téléphone, allez sur [Companion](https://specrails.dev/companion-app/) et ajoutez-la à votre écran d'accueil.
- **Vous voulez seulement regarder ?** Ouvrez la démo. Elle contient des données d'exemple et tous les écrans, mais ses actions répondent seulement que la démo sert à regarder.

## Appairer votre téléphone

L'appairage se fait avec deux QR codes, sans rien taper :

1. Sur Desktop, choisissez **Companion** dans la barre de titre (cela ouvre **Paramètres ▸ Mobile**). **Activez** l'accès mobile et choisissez **Appairer le compagnon web**. Un QR code s'affiche.
2. Dans l'app sur votre téléphone, choisissez **Connecter à Desktop** et scannez-le. Le téléphone affiche alors son propre QR code.
3. Sur Desktop, appuyez sur **Scanner le code du téléphone** et présentez le téléphone à la caméra de votre ordinateur. Desktop affiche **✓ Appairé**.

Utilisez les deux codes QR. Ne choisissez le mode manuel que si les deux appareils proposent la même procédure.

Vous pouvez appairer un même téléphone avec plusieurs Desktop, par exemple le Mac du bureau et celui de la maison. Dans l'app, **Paramètres ▸ Desktops appairés** les liste, et le titre de l'accueil passe de l'un à l'autre.

## Se repérer dans l'app

- **Le menu.** Touchez le bouton rond en haut à gauche, ou balayez vers la droite sur le premier écran. Il contient **Votre décision est attendue**, vos **Projets**, vos missions **Récentes** et **Tout voir**. En bas se trouvent **Paramètres**, **Rechercher** et **Nouvelle mission**.
- **Rechercher.** **Rechercher**, dans le menu, trouve les missions (titres et messages), les Specs, les fichiers et les projets, regroupés par type.
- **Précédent et suivant.** Balayez vers la droite pour revenir en arrière et vers la gauche pour avancer, comme dans un navigateur. Pendant le geste, l'écran de destination apparaît en dessous.
- **Accueil.** **Sur quoi travaillons-nous ?** Choisissez en dessous un projet et un modèle, décrivez la mission et envoyez-la. Au-dessus, la carte **Votre décision est attendue** liste ce qui vous attend.

## Ce que vous pouvez faire depuis le téléphone

### Missions

Dans une mission, vous pouvez :

- envoyer un message pendant qu'il travaille : il attend sous **En file pour le prochain tour**, où vous pouvez le modifier, **Orienter maintenant** ou le retirer.
- joindre une photo ou un fichier avec **+** . Les pièces jointes ne fonctionnent pas avec les moteurs locaux.

Sous chaque réponse de l'agent, vous avez **Copier** et **Dériver d'ici**. Une dérivation est une nouvelle mission avec la conversation jusqu'à ce point. Le menu **…** de la mission propose **Dériver dans une nouvelle mission**, **Renommer**, **Ajouter aux favorites**, **Archiver** et **Mettre à la corbeille** (avec **Annuler**). Les favorites sont les mêmes que sur Desktop.

### Votre décision est attendue

**Votre décision est attendue** regroupe par projet tout ce qui vous attend, comme la liste [À traiter](../getting-started/7-the-inbox.md) dans Desktop. Vous pouvez reporter une ligne ou la marquer comme faite ; Desktop voit la même chose.

Voir une demande dans la boîte de réception ne donne pas le droit de la traiter. Les missions et les décisions sur mobile exigent l’accès à tous les projets.

### Options du projet

Le menu **…** d'un projet ouvre ses paramètres, **Code** (les fichiers du projet) et **Corbeille**. **Corbeille** garde les missions et les Specs supprimées ; **Restaurer** en récupère une. La suppression définitive se fait sur Desktop.

**Analytics** montre la dépense d'IA, sa tendance et les tokens, sur 7, 30 ou 90 jours et par fournisseur.

### Tablettes

Sur un grand écran, les missions affichent la liste à côté de la conversation, et deux missions côte à côte. Au clavier, **⌘↵** envoie, **Esc** revient en arrière et **⌘1–3** change de section.

### Clair ou sombre

**Paramètres ▸ Apparence ▸ Thème** dans l'app propose **Système**, **Clair** et **Sombre**.

## Permissions

Le téléphone suit les mêmes règles que le [serveur MCP](5-mcp-server.md) de Desktop. **Paramètres ▸ MCP** sur Desktop décide de ce qu'il peut faire : faire des modifications, dépenser de l'argent en travail d'IA, ou faire des actions irréversibles. Une action désactivée le signale sur le téléphone.

Une action qui coûte de l'argent affiche d'abord son coût. Une action irréversible montre exactement ce qu'elle fera et attend votre **Oui**.

Dans **Paramètres ▸ Mobile** sur Desktop, vous pouvez limiter un appareil appairé à certains projets. Cet appareil garde les Specs, les rails et ce qui vous attend pour ces projets. Les missions ont besoin d'accéder à tous les projets.

## Loin de votre Wi-Fi

Le téléphone parle directement à votre ordinateur, par une connexion chiffrée. Vos missions, vos Specs et votre code ne passent jamais par un de nos serveurs.

Seule la reconnexion en utilise un : quand l'app se rouvre, le téléphone et Desktop se retrouvent grâce à une petite boîte aux lettres sur specrails.dev. Elle transporte les informations de connexion (adresses réseau et identifiants d'appareil), qui expirent au bout de 60 secondes, et rien sur vos projets.

Sur le même Wi-Fi, ça marche tout seul. Hors de chez vous, mettez les deux appareils sur le même réseau privé, par exemple avec **Tailscale** : installez-le sur l'ordinateur et sur le téléphone, et connectez-vous au même compte.

## En cas de problème

- **L'appairage ou la reconnexion échoue.** Vérifiez que les deux appareils sont sur le même Wi-Fi ou le même réseau privé, et que le réseau n'isole pas les appareils entre eux. Vérifiez que Desktop est ouvert et que **Paramètres ▸ Mobile** indique l'accès activé. Puis rouvrez l'écran d'appairage pour obtenir un nouveau QR code.
- **L'app affiche Mettez à jour Specrails Desktop.** Mettez Desktop à jour sur votre ordinateur, puis vérifiez à nouveau.
- **Une action se dit désactivée.** Activez-la dans **Paramètres ▸ MCP** sur Desktop.
- **Un projet manque.** L'appareil est peut-être limité à certains projets dans **Paramètres ▸ Mobile** sur Desktop.

## À garder à l'esprit

- Les alertes nécessitent que l’application reste ouverte.
- **Gardez Desktop ouvert.** L'app parle à un Desktop en marche. Si votre ordinateur se met en veille ou si Desktop se ferme, les mises à jour en direct s'interrompent jusqu'à son retour. [Garder l'ordinateur éveillé](../insights/4-background-processes.md) l'évite.
- **Rien ne s'exécute sur le téléphone.** Les dépôts, les sessions des fournisseurs et le travail des agents restent sur votre ordinateur.
