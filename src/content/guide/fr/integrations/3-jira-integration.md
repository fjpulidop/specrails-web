<!-- guide-revision: mission-first-v1 -->

# Garder Jira rattaché au projet

L’intégration Jira relie les specs d’un projet aux tickets d’un tableau Jira et synchronise leurs statuts au fil du travail. La sélection des dépôts indique où vont les changements de code ; elle ne redéfinit pas l’appartenance Jira.

## Configurer la correspondance

Ouvrez **Plugins**, choisissez **Connecter** sur la carte Jira et sélectionnez le projet. L’assistant comporte quatre étapes : connecter votre compte (l’URL Jira avec l’e-mail du compte et un jeton d’API pour Jira Cloud, ou un jeton d’accès personnel pour Jira Data Center), choisir le projet Jira, faire correspondre les statuts (facultatif ; sinon une détection automatique par catégorie est utilisée) et **Connecter**. Le jeton est stocké chiffré sur votre ordinateur ; l’application indique seulement s’il est présent.

Examinez les identifiants, titres et descriptions des tickets importés avant de lancer du travail. Décidez quel comportement reste géré dans Jira et quels détails de la spec sont affinés dans Specrails. Évitez de créer des copies indépendantes du même ticket simplement pour cibler un autre dépôt. Un projet se synchronise avec un seul tableau ; des projets différents peuvent utiliser des tableaux différents.

## Suivre la synchronisation

Lancer un rail passe le ticket lié en cours. Une exécution réussie le passe à votre statut de revue, et il n’atteint terminé que lorsque la pull request de la livraison est fusionnée ou que vous acceptez le résultat local ; une exécution en échec revient à faire, avec un commentaire qui inclut le résultat, l’identifiant de l’exécution, le coût et la durée. Specrails interroge Jira pour récupérer les changements faits sur le tableau : ils apparaissent donc dans l’intervalle d’interrogation plutôt qu’instantanément. Une spec créée dans un [Intent](/docs/missions-intent-mode) n’arrive dans Jira que lorsque sa livraison arrive en revue.

Les specs liées à Jira affichent leur clé sur la carte, avec **Ouvrir dans Jira**. La carte de connexion Jira propose **Synchroniser maintenant**, la liste **Mises à jour Jira en attente** avec **Réessayer**, l’interrupteur de synchronisation et **Déconnecter**. Se déconnecter ramène le projet à des specs locales ; les métadonnées Jira existantes sont conservées sans être utilisées, pas supprimées.

## Examiner les mises à jour

Vérifiez la clé du ticket externe avant une action qui écrit en retour. Un statut d’exécution local et un statut de workflow Jira appartiennent à des systèmes différents ; une exécution terminée ne prouve pas qu’une transition distante a réussi. Les écritures en retour passent par une file qui réessaie, et une mise à jour qui continue d’échouer apparaît dans la liste À traiter comme un échec de synchronisation Jira au lieu d’être perdue.

Si une synchronisation échoue, examinez l’erreur et réconciliez le ticket existant avant de réessayer. Ajouter un autre dossier à Specrails préserve le backlog du projet logique et sa correspondance d’intégration.
