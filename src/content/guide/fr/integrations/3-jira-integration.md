<!-- guide-revision: mission-first-v1 -->

# Garder Jira rattaché au projet

L’intégration Jira relie les tickets externes au workflow partagé du projet. La sélection des dépôts indique où vont les changements de code ; elle ne redéfinit pas l’appartenance Jira.

## Configurer la correspondance

Utilisez les paramètres de projet du plugin Jira pour connecter le site et le projet de tickets prévus. Confirmez l’authentification et examinez les identifiants, titres et descriptions des tickets importés avant de lancer du travail.

Décidez quel comportement reste géré dans Jira et quels détails de la spec sont affinés dans Specrails. Évitez de créer des copies indépendantes du même ticket simplement pour cibler un autre dépôt.

## Examiner les mises à jour

Vérifiez la clé du ticket externe avant une action qui écrit en retour. Un statut d’exécution local et un statut de workflow Jira appartiennent à des systèmes différents ; une exécution terminée ne prouve pas qu’une transition distante a réussi.

Si une synchronisation échoue, examinez l’erreur et réconciliez le ticket existant avant de réessayer. Ajouter un autre dossier à Specrails préserve le backlog du projet logique et sa correspondance d’intégration.
