<!-- guide-revision: mission-first-v1 -->

# Examiner et accepter une livraison

Une implémentation fournit des changements et des preuves à examiner. Des tests de base réussis ne prouvent pas que la fonctionnalité demandée existe.

## Choisir l’action

Intégrer localement applique le travail à la branche d’intégration vérifiée. Checkout déplace la branche de travail dans le dossier local du dépôt ; ce n’est pas une acceptation de la spec. Une PR exige de vérifier dépôt, branche cible et diff. Specrails ouvre les PR en brouillon et ne les fusionne jamais : la fusion se fait dans GitHub, par vous ou vos relecteurs. Un worktree est un checkout Git isolé, pas un espace hébergé par GitHub.

## Lire le dossier de revue

Le dossier de revue liste les points d’attention avant que vous décidiez. Les installations de dépendances qui ont échoué viennent en premier, par exemple un registre privé qui répond 401, car les vérifications qui en dépendent n’ont pas tourné. Le nombre de fichiers de test couvre tous les dépôts du changement. Si l’exécution [a laissé la vérification à la CI](/docs/missions-intent-mode), le dossier indique que le changement n’a pas été vérifié localement : vérifiez la CI de la PR avant de fusionner.

## Préserver les résultats partiels

Pour plusieurs dépôts, examinez chaque livraison, y compris les résultats sans changement. L’intégration n’est pas une transaction atomique entre dépôts : ceux déjà acceptés restent enregistrés si une autre action échoue.

En cas de conflit ou de base modifiée, conservez vos changements locaux, lisez l’erreur et réessayez uniquement l’action restante. Ne supprimez pas un worktree pour masquer une carte. Une révision conserve le périmètre figé et le contexte de la livraison précédente.

Pour un Intent sur plusieurs dépôts, fusionnez dans l’ordre de lancement enregistré. Fusionner ou publier un dépôt avant ceux dont il dépend est refusé ; vous pouvez le forcer après confirmation.
