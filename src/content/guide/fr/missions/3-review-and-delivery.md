<!-- guide-revision: mission-first-v1 -->

# Examiner et accepter une livraison

Une implémentation produit des preuves et une décision de livraison. Examinez le diff réel et la vérification de chaque dépôt concerné avant de faire passer le travail dans votre checkout habituel ou dans une pull request.

## Comprendre les actions

Une exécution terminée ne vous pose qu’une question : que faire de son résultat. La carte affiche un bouton principal pour l’étape suivante (créer la PR, la publier ou la vérifier) et **Relire**, qui ouvre le dossier de revue. Le reste se trouve sous **Plus d'actions**.

| Action | Ce qu’il faut vérifier |
| --- | --- |
| **Créer la PR** / **Publier** | Dépôt cible, branche de base, diff et authentification GitHub disponible |
| **Intégrer en local** | La branche d’intégration sur cet ordinateur ; GitHub n’est pas nécessaire, et vous confirmez d’abord |
| **Changer de branche** | La branche de revue vérifiée va passer dans le dossier local de ce dépôt |
| **Abandonner** | Le résultat et sa branche sont supprimés après votre confirmation |
| **Demander des changements** | Le périmètre figé d’origine et la livraison précédente restent la référence |

Specrails ouvre les PR en brouillon et ne les fusionne jamais : la fusion se fait dans GitHub, par vous ou vos relecteurs. Changer de branche n’équivaut pas à accepter la spec partagée. Un worktree est un checkout Git isolé, pas un espace hébergé par GitHub. Les actions de livraison conservent le dépôt et la révision pour lesquels elles ont été préparées.

**Intégrer en local** n’exige pas un checkout propre. Les modifications non commitées qui ne touchent pas les fichiers livrés restent où elles sont ; celles qui se recoupent sont enregistrées dans un stash Git nommé puis restaurées ensuite. Si leur restauration entre en conflit, l’intégration reste telle quelle, le stash est conservé et la carte propose **Restaurer mes modifications**. Avec **Pousser après l’intégration locale** activé pour le dépôt, la branche d’intégration est aussi poussée vers `origin`, jamais en force.

## Lire le dossier de revue

Le dossier a deux vues. **Aperçu** contient le verdict, les preuves et les boutons de décision ; il s’ouvre sur **Points à examiner**, le court brief du relecteur sur les endroits les plus risqués, les chemins de code qu’aucun test n’exerce et les vérifications que seule une personne peut faire. **Modifications** liste chaque fichier modifié avec ses compteurs `+`/`−` et affiche son diff en mode **Unifié** ou **Côte à côte**, avec les notes du relecteur sous les lignes qu’elles concernent. Sélectionnez des lignes et choisissez **Demander une modification à l'agent** pour enregistrer un retour de revue sur la spec pour sa prochaine exécution ; **Ouvrir dans l’éditeur** ouvre le fichier dans l’éditeur choisi dans **Paramètres ▸ Code**.

**À regarder avant d'accepter** liste les points d’attention. Les installations de dépendances qui ont échoué viennent en premier, par exemple un registre privé qui répond 401, car les vérifications qui en dépendent n’ont pas tourné. Le nombre de fichiers de test couvre tous les dépôts du changement. Si l’exécution [a laissé la vérification à la CI](/docs/missions-intent-mode), le dossier indique que le changement n’a pas été vérifié localement : vérifiez la CI de la PR avant de fusionner.

Chaque livraison est aussi confrontée à sa branche de base telle qu’elle est maintenant, en mémoire et sans toucher votre checkout : elle peut signaler **Conflit avec main**, une collision avec la livraison d’un autre rail, ou que la base a bougé depuis la création de la branche. Cela nécessite Git 2.38 ou plus récent.

## Garder la pull request au vert

Après la création d’une PR depuis une mission, la conversation propose **Surveiller et corriger la CI de la PR #N**. Cela ne démarre jamais de soi-même. Choisissez **Démarrer** et le loop intégré **Réparer la CI de la PR** attend les vérifications, corrige celles qui échouent, résout les conflits avec la branche de base en la fusionnant, vérifie en local et pousse sur la même PR jusqu’à ce que les vérifications passent. Il ne pousse jamais en force, n’affaiblit aucune vérification, ne fusionne ni ne ferme la PR ; s’il ne peut pas terminer, il s’arrête et explique pourquoi. Vous pouvez le démarrer plus tard avec **Corriger CI / conflits** sur la carte de la PR.

## Débloquer une livraison

Lisez le conflit ou l’explication d’état obsolète signalés. Conservez vos modifications locales, résolvez le problème précis et réessayez l’action restante. Ne supprimez pas un worktree simplement pour faire disparaître la carte : il peut contenir le travail à examiner.

Pour une spec sur plusieurs dépôts, chaque dépôt requis doit être accepté, y compris les livraisons explicites sans changement. Les dépôts acceptés restent enregistrés si une autre intégration échoue. Examinez le résultat final au lieu de supposer que des tests de base ou un résumé du modèle prouvent que la fonctionnalité est implémentée.

Pour un Intent sur plusieurs dépôts, fusionnez dans l’ordre de lancement enregistré. Fusionner ou publier un dépôt avant ceux dont il dépend est refusé avec **Mergez d'abord les pull requests dont elle dépend** ; vous pouvez tout de même le forcer après confirmation, avec **Livrer quand même**.
