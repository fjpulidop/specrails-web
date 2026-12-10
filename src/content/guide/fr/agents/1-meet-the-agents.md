<!-- guide-revision: mission-first-v1 -->

# Comprendre les rôles des agents

Les rôles rendent une implémentation plus facile à examiner : la planification, le développement et la revue ont des responsabilités différentes, même lorsque le même fournisseur les exécute.

## Suivre les passages de relais

L’architecte (`sr-architect`) transforme le périmètre convenu en une conception et des tâches concrètes. Le développeur (`sr-developer`) modifie les dépôts sélectionnés et vérifie le résultat. Le relecteur (`sr-reviewer`) contrôle l’implémentation par rapport à la spec, au code source réel et aux preuves de vérification.

L’agent de mission coordonne le workflow qui entoure ce travail : il peut examiner le projet, créer des specs, lancer des loops et présenter les actions de livraison. Sa conversation n’est pas la même chose que les sessions internes des rôles de l’exécution.

## Examiner les preuves, pas les étiquettes

Une étiquette « relecteur » ne prouve pas qu’une revue a eu lieu. Cherchez la phase enregistrée, les vérifications et les constats. Une relance doit reprendre le travail inachevé approprié avec un contexte borné, plutôt que de prétendre reprendre une session de fournisseur qui n’existe plus.

Tout agent qui travaille sur une spec reçoit d’abord son [intent](/docs/missions-intent-mode), comme source de vérité du pourquoi et du résultat attendu ; le relecteur juge aussi le travail à son aune.

Les rôles viennent de Specrails Core, le moteur inclus dans Desktop, et non de fichiers de votre dépôt ; l’onglet **Agents ▸ Catalogue** du projet affiche la définition en vigueur de chaque rôle. Le workflow Core que Desktop a installé dans le projet et les capacités du fournisseur déterminent comment les rôles sont répartis. Lisez les [paramètres du fournisseur](/docs/pipeline-picking-an-engine-per-rail) avant de supposer que tous les adaptateurs utilisent des sous-agents identiques.
