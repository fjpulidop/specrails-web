<!-- guide-revision: mission-first-v1 -->

# Utiliser le terminal du projet

Le terminal intégré vous donne un shell local à côté de la mission. C’est un outil de travail, distinct de l’historique des processus en arrière-plan enregistré par l’agent.

## L’ouvrir

Appuyez sur **Cmd+J** (**Ctrl+J** sous Windows et Linux) ou utilisez le bouton à l’extrémité droite de la barre d’état. Vous pouvez garder jusqu’à dix sessions par projet, chacune dans son propre onglet que vous pouvez renommer. Elles démarrent dans le dossier du projet avec votre profil de shell et continuent de tourner quand vous masquez le panneau, changez d’onglet ou changez de projet ; seule la fermeture d’une session y met fin. L’état du panneau est mémorisé par projet, et **Cmd+F** cherche dans l’historique défilant.

## Confirmer le répertoire

Vérifiez le projet, le dépôt et le répertoire courant sélectionnés avant d’exécuter une commande. Dans un projet à plusieurs dépôts, des chemins relatifs similaires peuvent désigner du code différent. Un onglet de terminal ne suit pas automatiquement un worktree de livraison ni un autre dépôt sélectionné ailleurs.

Utilisez les commandes de développement et de vérification documentées par le projet. Gardez les services de longue durée visibles, et arrêtez le processus que vous avez lancé lorsque vous n’en avez plus besoin.

## Observer les services de l’agent

Pour un serveur lancé par les outils d’arrière-plan de la mission, ouvrez [Processus](/docs/insights-background-processes). Cette vue conserve des logs bornés et l’identité du processus même après la disparition de la puce en direct.

La sortie du terminal et les logs des processus peuvent contenir des données d’application ou des secrets. Relisez-les avant de les copier ou de les joindre à un autre service.
