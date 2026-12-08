<!-- guide-revision: mission-first-v1 -->

# Utiliser la conversation de mission

La conversation de mission est l’endroit principal pour travailler avec Specrails. Elle réunit le contexte du projet, les références, les outils et les décisions de livraison, tandis que le Tableau reste disponible pour organiser directement.

## Commencer par l’intention

Décrivez le résultat voulu et les contraintes. Demandez une investigation quand l’implémentation n’est pas encore claire, et relisez une spec avant de lancer un travail important. Utilisez `@` pour le contexte utile et `#` pour une spec ou une autre référence enregistrée ; les specs sont prioritaires dans le sélecteur. `@rail-N` désigne un rail avec ses specs et son état.

Les références restent à l’endroit où vous les insérez dans le message. Vérifiez le dépôt sélectionné quand vous ajoutez des fichiers aux chemins similaires. Les numéros de spec et les identifiants d’exécution dans les réponses de l’agent sont cliquables.

## Régler le niveau de permission de l’agent

Le niveau affiché à côté du compositeur décide de ce que l’agent peut faire ; appuyez sur **Shift+Tab** pour passer de l’un à l’autre. Chaque niveau inclut les précédents :

| Niveau | Ce qu’il permet |
| --- | --- |
| **Observer** | Lecture seule ; rien ne change |
| **Modifier** | Créer et modifier des specs, des paramètres et la configuration des rails (réversible) |
| **Opérer** | Lancer du travail d’IA qui coûte de l’argent |
| **Autonome** | Supprimer et arrêter des choses (irréversible) |

Si une action demande un niveau supérieur, l’agent s’arrête et le nomme. Passer à **Autonome** vous demande toujours une confirmation ; baisser le niveau est immédiat.

## Garder le contrôle pendant le travail

Envoyer pendant un tour met par défaut le message en file d’attente. Promouvez un message en attente avec **Orienter** quand il doit atteindre l’agent actif sans l’arrêter, ou modifiez et supprimez les messages encore en attente. **Arrêter** est une action distincte.

Le **Plan de travail** suit en direct la propre liste de tâches de l’agent, étape par étape : la liste de tâches de Claude ou le plan de Codex. Quand l’agent lance du travail, une bande au-dessus du compositeur suit l’exécution (ce qu’elle fait, le temps et le coût réel jusqu’ici) et propose la seule action qu’elle attend de vous. Les actions qui démarrent une nouvelle exécution payante ou que d’autres personnes voient ouvrent la carte de l’exécution pour que vous confirmiez là.

Un anneau à côté du compositeur montre le remplissage du contexte du fournisseur. Depuis sa fenêtre contextuelle, **Repartir de zéro avec un résumé** démarre une nouvelle session du fournisseur qui ne connaît qu’un résumé écrit de la mission ; l’historique reste.

## Organiser et réutiliser les missions

Faites un clic droit sur une mission dans la barre latérale pour **Vue partagée**, **Ouvrir à droite** ou **Ouvrir en dessous**, ou faites-la glisser à côté d’une autre. Le menu **Diviser et organiser les panneaux** de chaque panneau le déplace, l’échange, l’agrandit ou le ferme ; fermer un panneau n’arrête jamais la mission. **Archiver** garde une mission terminée en lecture seule jusqu’à ce que vous la **Restaurer** ; les missions supprimées restent dans **Supprimés récemment** pendant 30 jours.

Sélectionnez du texte dans une conversation pour **Poser une question** (une question annexe qui n’est pas enregistrée), **Ajouter à la mission** ou **Démarrer une autre mission**, à partir de zéro ou comme fork avec le contexte de la conversation.

## Sous-agents et connecteurs

Certains fournisseurs peuvent confier des parties d’une tâche à des sous-agents qui travaillent en parallèle. Ils sont activés par défaut et multiplient le coût d’une requête : désactivez-les par projet dans **Paramètres du projet ▸ Sous-agents**, et choisissez sous **Exécuter les sous-agents avec** si c’est la CLI de la mission qui les exécute ou un autre fournisseur et modèle. Les sous-agents en cours apparaissent sur une seule ligne compacte sous la réponse qui les a lancés.

Les missions peuvent aussi utiliser les connecteurs et serveurs MCP que vous avez déjà configurés chez chaque fournisseur. **Paramètres ▸ Fournisseurs d'IA ▸ Connecteurs dans les missions** les liste ; désactivez ceux dont vos missions n’ont pas besoin, car chacun peut ajouter des tokens à chaque requête. **Mesurer les tailles** estime ce coût. Un changement s’applique au tour suivant.

Commencez par [votre première mission](/docs/missions-first-mission), puis lisez [accusés de réception et orientation](/docs/missions-steering-and-receipts) et [les actions de livraison](/docs/missions-review-and-delivery).
