<!-- guide-revision: mission-first-v1 -->

# Choisir un fournisseur et ses capacités

Les paramètres d’exécution appartiennent au fournisseur choisi. Un nom de modèle familier n’implique pas que chaque fournisseur prenne en charge les mêmes réglages de raisonnement, de sortie structurée ou d’approbation.

## Vérifier d’abord la disponibilité

Authentifiez la CLI du fournisseur et confirmez son statut dans Specrails. Choisissez parmi les modèles et les valeurs d’effort proposés par les réglages de ce fournisseur. Une CLI installée peut tout de même échouer parce que sa session, son quota ou son service distant est indisponible.

Claude et Codex ont des adaptateurs différents. Les combinaisons non prises en charge doivent échouer avant le démarrage d’un loop ; par exemple, on ne peut pas supposer qu’une étape exigeant une réponse structurée sans outils fonctionne avec tous les fournisseurs.

## Utiliser le bon niveau de contrôle

Le choix de fournisseur et de modèle d’un rail contrôle son exécution. Les profils de rôles et le routage par agent dépendent du fournisseur et du workflow Core que Desktop a installé dans le projet ; examinez la configuration effective plutôt que de supposer qu’un profil modifie chaque appel.

Le loop Freestyle de la galerie fonctionne avec toutes les CLI de fournisseurs et tous les moteurs locaux. Pour un lancement depuis une mission, les étapes du loop héritent du fournisseur, du modèle et de l’effort de la mission, sauf si une étape les remplace explicitement dans l’éditeur de loops. Les connexions aux fournisseurs se gèrent dans **Paramètres ▸ Fournisseurs d'IA**.

Pour comparer des exécutions, gardez la même spec, la même révision du dépôt et les mêmes critères de vérification. Traitez séparément les coûts déclarés, estimés et indisponibles. Consultez les [profils](/docs/agents-profiles-and-the-balanced-default) et l’[usage](/docs/insights-analytics-and-cost-tracking).
