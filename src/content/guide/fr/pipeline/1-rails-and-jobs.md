<!-- guide-revision: mission-first-v1 -->

# Choisir un loop et suivre son rail

Un loop définit le processus ; un rail est la voie d’exécution ; un job ou une exécution enregistre ce qui s’est réellement passé. Les missions peuvent les lancer pour vous, tandis que le Tableau expose directement les mêmes commandes.

## Choisir le processus adapté à la demande

| Loop | À utiliser pour |
| --- | --- |
| Implement | Une spec convenue : planifier, implémenter, relire et vérifier, en corrigeant les échecs jusqu’à ce que les vérifications passent |
| Réparer la CI de la PR | Une pull request dont la CI échoue ou qui entre en conflit avec sa branche de base ; démarré depuis **Corriger CI / conflits** ou depuis la proposition d’une mission |
| Personnalisé | Vos propres étapes d’IA, de shell et de décision, y compris les loops que vous ajoutez depuis la galerie **Modèles** (par exemple Freestyle ou SDD Quick) |
| Intent → Spec | Du code que vous avez construit dans une [session Intent](/docs/missions-intent-mode) : dérive la spec et le changement OpenSpec, puis vérifie, relit, archive et livre |

Implement est le loop intégré que vous choisissez pour une spec. Réparer la CI de la PR est aussi intégré, et part d’une livraison ou d’une pull request plutôt que d’une spec. Specrails ne place jamais de lui-même un loop de la galerie sur un rail. Intent → Spec ne se lance que depuis une session Intent, lorsque vous appuyez sur **Remettre** ; il n’apparaît pas comme un loop que vous pouvez choisir pour une spec.

Implement exécute toutes les specs d’un rail en une seule exécution. Pour travailler sur des specs indépendantes en parallèle, placez-les sur des rails distincts : chaque rail adossé à Git travaille dans son propre worktree isolé. **+ Ajouter**, dans l’en-tête des rails, crée une autre voie, et **Tout lancer** démarre tous les rails prêts après une seule confirmation qui indique le coût total.

## Vérifier avant de lancer

Sélectionnez le fournisseur, les paramètres de modèle pris en charge et les dépôts avant de démarrer. Avant le lancement, **Tout lancer** vérifie l’espace disque libre là où se trouvent les worktrees, si chaque moteur et GitHub sont connectés, et combien de quota d’abonnement il reste ; une vérification échouée bloque le lancement jusqu’à ce que vous corrigiez le problème. Un rail réservé ou en file d’attente ne prouve pas qu’un modèle a commencé à travailler.

Quand l’historique est suffisant, le rail indique combien de temps durent habituellement les exécutions de ce type et, quand le moteur facture à l’usage, ce qu’elles coûtent habituellement, par exemple *En général 6–9 min · 2–4 $ pour ce type d’exécution*. La fourchette repose sur au moins cinq exécutions comparables dans ce projet ; d’ici là, il affiche *Pas encore assez d’historique*. C’est une estimation, jamais une facture.

## Lire l’aboutissement comme une preuve

Suivez l’étape en direct, le résultat de vérification et toute raison d’échec. Un test de base réussi ne prouve pas que la fonctionnalité existe ; la revue doit aussi vérifier le comportement demandé. Les limites d’itérations, de temps et de dépense arrêtent un loop lorsqu’il ne peut pas aboutir en toute sécurité.

Quand une exécution atteint la limite d’usage d’un fournisseur, elle se met en pause au lieu d’échouer et reprend d’elle-même à la réinitialisation. Vous pouvez choisir **Reprendre maintenant**, **Ne pas reprendre automatiquement** ou, pour un loop dont Specrails exécute les étapes, **Continuer maintenant avec** un autre fournisseur. Un tour de mission qui atteint la limite laisse une carte avec l’heure de réinitialisation et ne reprend jamais de lui-même.

Pour arrêter un rail, utilisez **Arrêter** dans son en-tête. Une [limite de dépense](/docs/insights-analytics-and-cost-tracking) quotidienne, hebdomadaire ou mensuelle met la file d’attente en pause d’elle-même.

Une implémentation terminée produit une [livraison à examiner](/docs/missions-review-and-delivery). Elle ne rend pas automatiques toutes les intégrations ou publications.
