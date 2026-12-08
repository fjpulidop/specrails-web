<!-- guide-revision: mission-first-v1 -->

# Utiliser les profils à bon escient

Les profils sont des préréglages de workflow qui répartissent la capacité des modèles entre les rôles. Ils ne sont utiles que là où le fournisseur sélectionné et le workflow installé les prennent en charge.

## Partir des paramètres effectifs

Les profils se trouvent dans l’onglet **Agents ▸ Profils** du projet. Tant que vous n’en créez pas, un projet utilise un profil `default` avec les trois rôles de base. Un rail utilise le profil choisi dans son en-tête, puis votre profil par défaut personnel pour le projet, puis `default` ; le choix est figé au lancement, si bien que modifier un profil ne réécrit jamais une exécution déjà démarrée.

Examinez le profil affiché par Specrails plutôt que de supposer qu’une ancienne valeur par défaut s’applique à votre installation. Un préréglage équilibré cherche à répartir le travail de façon raisonnable ; il ne peut pas prévoir la complexité ni le coût d’un changement particulier.

Claude dispose de chemins qui tiennent compte des profils. Codex expose ses propres réglages de modèle et de capacités, et les moteurs locaux n’utilisent ni profils ni rôles personnalisés. Un nom de profil ne doit pas être interprété comme la promesse que chaque appel imbriqué utilise le même modèle.

## Comparer sur une vraie tâche

Gardez la spec et les critères de vérification stables, puis comparez l’aboutissement, les corrections et l’usage mesuré. L’onglet **Utilisation** indique combien d’exécutions ont utilisé chaque profil. Un appel individuel moins cher peut tout de même entraîner davantage de relances. Ne modifiez que les rôles que vous avez une raison d’ajuster, et vérifiez la configuration obtenue avant le lancement.

Continuez avec les [modèles par agent](/docs/agents-customizing-models-per-agent).
