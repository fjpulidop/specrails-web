<!-- guide-revision: mission-first-v1 -->

# Construire un loop personnalisé réutilisable

Le Loop Builder transforme un processus en étapes reliées que vous pouvez examiner et réutiliser. Partez d’un loop intégré lorsqu’il convient, puis personnalisez les vérifications dont votre projet a réellement besoin.

## Modifier un loop intégré

Les loops intégrés sont Implement et Réparer la CI de la PR (plus Tester sur appareil mobile lorsqu’un plugin d’appareil mobile est installé). Ouvrez-en un et modifiez-le sur place comme n’importe quel autre loop. Rien ne change tant que vous ne publiez pas ; ensuite, votre version est utilisée partout où ce loop intégré s’exécute, y compris les rails, les lancements depuis une mission et Companion. **Restaurer l'original** le ramène à la version livrée avec Desktop, et **Dupliquer** en fait plutôt une copie séparée. Les loops intégrés ne peuvent pas être supprimés. **Exécuter sur une PR…** démarre Réparer la CI de la PR sur n’importe quelle pull request ouverte du projet. Le loop Intent → Spec ne figure pas dans la bibliothèque : il ne s’exécute que depuis une [session Intent](/docs/missions-intent-mode).

Freestyle et SDD Quick (OpenSpec) sont des loops prêts à l’emploi de la galerie **Modèles**. Ajoutez-en un volontairement lorsque vous le souhaitez ; Specrails ne les place jamais de lui-même sur un rail. Un rail encore réglé sur l’un des anciens loops intégrés revient à Implement, et un loop intégré que vous aviez modifié est conservé comme loop ordinaire dans votre bibliothèque.

## Donner un contrat à chaque étape

Utilisez des étapes d’IA pour l’investigation ou l’implémentation, des étapes shell pour les commandes déterministes et des deciders pour les conditions de poursuite explicites. Reliez les chemins de succès et d’échec, et fixez des limites d’itérations, de délai et de budget lorsqu’elles sont disponibles.

Une étape de vérification utile teste à la fois le build et le comportement demandé. Une instruction de réparation doit traiter l’échec signalé : une implémentation manquante exige du travail d’implémentation, tandis qu’un test en échec peut appeler une correction ciblée. Ne réduisez pas chaque échec à « faire passer les tests au vert ».

## Définir le périmètre de dépôts

Choisissez le dépôt pour les commandes qui dépendent d’un répertoire de travail. Pour un travail coordonné, le lancement doit inclure toutes les cibles nécessaires. Évitez les commandes shell qui déduisent un autre dépôt à partir d’un chemin relatif hors du périmètre sélectionné.

Prévisualisez le graphe, vérifiez les capacités du fournisseur et essayez un changement borné avant de le réutiliser largement. Le nœud End d’un graphe enregistre le résultat configuré ; examinez ses preuves avant d’[accepter la livraison](/docs/missions-review-and-delivery).

## Composer et valider le graphe

Utilisez le catalogue disponible dans votre version de Desktop. Faites glisser des étapes sur le canevas, reliez leurs résultats et configurez chaque étape dans son inspecteur. Validez le graphe avant de le publier ; corrigez les erreurs de nœud et de paramètre signalées avant de lancer. Specrails Core est le moteur intégré à Desktop qui exécute ces workflows. Gérez sa version dans Paramètres de Desktop → Mises à jour → Specrails Core.

Donnez à chaque rôle uniquement l’accès dont il a besoin. Séparez l’investigation en lecture seule des changements de code, et reliez les changements à une vérification explicite. Les branches parallèles partagent le budget du workflow ; un nœud End réussi ne suffit pas à établir qu’un workflow qui écrit dispose de preuves vérifiées.

Lorsque le Core sélectionné expose des limites d’invocation, les pièces prompt, rôle et decider
proposent `timeoutMs` et `idleTimeoutMs`. Réglez une limite sur `0` pour désactiver ce
minuteur d’étape, ou supprimez le champ pour hériter de la valeur par défaut. Les budgets et
l’annulation du workflow entier s’appliquent toujours. Une étape de vérification qui pose une question
bloquante attend votre réponse avant d’accepter un résultat de succès.

Lorsqu’un graphe hérité enregistré est remplacé pour la première fois par des pièces Core, son graphe d’origine est préservé. La bibliothèque propose alors **Exporter le graphe d’origine**. L’export porte un nom distinct pour que vous puissiez l’importer comme brouillon séparé sans remplacer le workflow actuel. La conversion et les modifications ultérieures ne publient jamais un loop automatiquement.

Utilisez **Définir des variables** pour un état qui doit survivre à une pause : définissez des valeurs JSON typées ou ajustez un compteur entier existant. Cette pièce ne fait aucun appel d’IA. Toutes les mises à jour sont validées ensemble ; un compteur invalide laisse toutes les variables inchangées. Les variables d’un composant mappé restent locales à ce composant.

Pour un Decider, **Continuer tant que cette condition est remplie** peut protéger un travail obligatoire inachevé. Par exemple, `$vars.failedPass == true` transforme une proposition d’arrêt en poursuite jusqu’à ce que le workflow efface cet indicateur. La décision s’exécute toujours, et un travail répété sans changement reste soumis à la limite d’absence de progrès. Les questions humaines mettent toujours en pause en attendant une réponse.

Pour migrer un loop hérité enregistré, choisissez **Convertir vers Core** dans la bibliothèque de loops. Sélectionnez le dépôt d’origine lorsqu’une étape shell n’a pas de périmètre explicite. La conversion valide le graphe et enregistre un brouillon avec une copie exportable de l’original. Examinez les étapes reliées et publiez explicitement. Les loops en cours d’exécution ne peuvent pas être convertis ; les modifications en conflit sont préservées. Les loops convertis qui écrivent exigent de vraies commandes de vérification, et SDD Quick utilise la version d’OpenSpec incluse dans Core. Mettez Core à jour si la conversion n’est pas disponible.

Pour voir quels loops enregistrés demandent encore votre attention, ouvrez **Vérification de la migration vers Core** dans la bibliothèque de loops et choisissez **Vérifier**. Elle liste les loops que le Core installé rejette, ceux prêts à être convertis et ceux qui ont besoin d’un dépôt ou d’une autre correction. Elle ne convertit ni ne publie jamais rien d’elle-même.

Un futur Core qui n’exécute que des workflows Core refuse de lancer un loop non converti sur un rail. Desktop affiche alors un message qui vous oriente vers **Convertir vers Core** au lieu de démarrer une exécution qui échouerait en cours de route. Les exécutions déjà démarrées conservent la version de Core qui les a créées.
