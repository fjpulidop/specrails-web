<!-- guide-revision: mission-first-v1 -->

# Choisir un loop et suivre son rail

Un loop définit le processus ; un rail est la voie d’exécution ; un job ou une exécution enregistre ce qui s’est réellement passé. Les missions peuvent les lancer pour vous, tandis que le Tableau expose directement les mêmes commandes.

## Choisir le processus adapté à la demande

| Loop | À utiliser pour |
| --- | --- |
| Implement | Une spec convenue, avec architecture, implémentation et revue |
| Personnalisé | Vos propres étapes d’IA, de shell et de décision, y compris les loops que vous ajoutez depuis la galerie de loops (par exemple Freestyle ou Quick SDD) |
| Intent → Spec | Du code que vous avez construit dans une [session Intent](/docs/missions-intent-mode) : dérive la spec et le changement OpenSpec, puis vérifie, relit, archive et livre |

Implement est le seul loop intégré, et Specrails ne propose jamais d’autres loops de lui-même. Intent → Spec ne se lance que depuis une session Intent, lorsque vous appuyez sur **Remettre** ; il n’apparaît pas comme un loop que vous pouvez choisir pour une spec.

Implement exécute toutes les specs d’un rail en une seule exécution. Pour travailler sur des specs indépendantes en parallèle, placez-les sur des rails distincts.

Sélectionnez le fournisseur, les paramètres de modèle pris en charge et les dépôts avant de démarrer. Vérifiez les prérequis et la capacité : un rail réservé ou en file d’attente ne prouve pas qu’un modèle a commencé à travailler.

## Lire l’aboutissement comme une preuve

Suivez l’étape en direct, le résultat de vérification et toute raison d’échec. Un test de base réussi ne prouve pas que la fonctionnalité existe ; la revue doit aussi vérifier le comportement demandé. Les limites d’itérations et de temps arrêtent un loop lorsqu’il ne peut pas aboutir en toute sécurité.

Une implémentation terminée produit une [livraison à examiner](/docs/missions-review-and-delivery). Elle ne rend pas automatiques toutes les intégrations ou publications.
