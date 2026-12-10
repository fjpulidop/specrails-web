<!-- guide-revision: mission-first-v1 -->

# S’orienter dans l’espace de travail

Le mode Mission est le point de départ pour parler à l’agent et suivre le travail. Le mode Tableau offre une vue organisationnelle du même backlog de projet.

## Commencer par la mission

Sélectionnez le projet, ouvrez une mission et utilisez le compositeur pour décrire un résultat. Les réglages de fournisseur, de modèle et de permissions s’appliquent aux opérations de l’agent ; choisissez ceux qui conviennent à la tâche. Utilisez des références pour désigner précisément une spec, un fichier ou un dépôt.

L’espace de travail réunit la conversation, les cartes de livraison, les fichiers, Git, le navigateur et le terminal. N’ouvrez que les panneaux dont vous avez besoin : lire du code ne demande pas d’éditeur, et examiner un processus ne demande pas une autre session de terminal.

## Utiliser le Tableau pour organiser le travail

Le Tableau regroupe les specs par statut et par priorité. Les rails vous permettent de choisir un loop et d’examiner les étapes d’une implémentation. Changez de vue pour planifier plusieurs specs ou répartir du travail indépendant sur plusieurs rails ; revenir à la mission garde la conversation comme l’endroit d’où vous dirigez le travail.

Dans l’application native, les [fenêtres de mission séparées](/docs/missions-mission-windows) vous permettent de garder des tâches indépendantes visibles. L’agent reste dans le backend local partagé. Les Paramètres, un job ouvert depuis une mission, ainsi que les Loops et les Plugins en mode Mission s’ouvrent aussi dans leur propre fenêtre ; dans la version navigateur, ils s’ouvrent sous forme de panneaux.

## Lire la barre d’état

La fine barre du bas reste vide tant qu’il n’y a rien à signaler :

- **Connexion** n’affiche **Reconnexion…** ou **Hors ligne** que lorsque l’application perd son serveur local.
- **Mise à jour** apparaît quand une nouvelle version est prête et que l’application est inactive depuis un moment. Voir les [mises à jour](/docs/settings-updates).
- **Utilisation du forfait** affiche le fournisseur le plus proche de sa limite d’abonnement : neutre sous 80 %, orange à partir de 80 %, rouge à partir de 90 %, avec l’heure de réinitialisation quand le fournisseur refuse les requêtes. Survolez-la ou cliquez dessus pour voir les fenêtres de chaque fournisseur. L’usage inclut l’activité en dehors de Specrails ; les valeurs indisponibles ne valent pas zéro.
- **Ressources de l'app** apparaît pendant que du travail s’exécute : CPU, mémoire et processus par source, les ports qu’utilise l’exécution de chaque rail, et la réactivité. Dans l’application native, **Garder l’ordinateur éveillé** se trouve aussi ici ; tant qu’il est activé, une icône de tasse le signale.
- Le **bouton du terminal** ouvre le [terminal du projet](/docs/insights-the-integrated-terminal) (**Cmd+J** / **Ctrl+J**).

## Organiser les conversations et retrouver les choses

Utilisez la Vue partagée pour comparer différentes missions ; une conversation déjà visible ne propose pas d’action de partage redondante. La barre latérale contient vos projets et vos missions, avec Docs, Analytics, Companion et Paramètres dans sa rangée du bas.

**Cmd/Ctrl+K** ouvre la palette de commandes, la liste **À traiter** rassemble ce qui vous attend, et le **Tableau en direct** affiche toutes les exécutions de tous les projets. Voir [recherche, À traiter et Tableau en direct](/docs/getting-started-search-inbox-and-live-board). Appuyez sur **?** pour afficher l’aide-mémoire des raccourcis, qui cherche aussi dans ce guide.
