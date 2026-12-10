<!-- guide-revision: mission-first-v1 -->

# Savoir quoi sauvegarder

Vos dépôts et les données locales de Specrails sont des parties différentes de l’espace de travail. Sauvegardez les deux lorsque vous protégez ou déplacez votre travail.

## Conserver les deux couches

Les fichiers source restent dans les dossiers que vous avez enregistrés. Les specs, les artefacts d’exécution, les worktrees et l’historique du projet peuvent avoir des emplacements gérés distincts. Le répertoire de données Specrails par défaut est `~/.specrails` ; une configuration d’environnement explicite peut le modifier. **Paramètres ▸ À propos** indique l’emplacement exact de la base de données. Specrails ne réécrit pas le `.gitignore` de votre dépôt et n’y disperse pas ses propres fichiers ; l’exception délibérée, ce sont vos specs OpenSpec, qui vivent dans le dépôt sous `openspec/` pour être versionnées et relues avec le code.

Un projet logique à plusieurs dépôts conserve un seul backlog et une seule identité d’intégration tout en gardant des appartenances de dépôts séparées. Ajouter un dossier n’importe pas l’historique d’un autre projet.

## Récupérer l’espace disque des worktrees conservés

Chaque exécution de rail travaille dans son propre worktree Git. Quand une exécution se termine, Specrails ne supprime ce worktree que s’il peut prouver que rien ne serait perdu ; sinon, il le conserve. **Paramètres ▸ Stockage** liste les worktrees conservés de tous les projets avec leur taille, leur durée d’inactivité et ce que leur suppression ferait perdre. Sélectionnez ceux marqués comme n’ayant rien à perdre et choisissez **Retirer** ; les branches sont conservées, sauf si vous demandez aussi de supprimer celles qui ne contiennent rien de nouveau. Les worktrees avec des modifications non commitées ou des fichiers qui n’existent que là ne peuvent pas être sélectionnés.

Les fichiers que Specrails ajoute au worktree d’une exécution n’entrent jamais dans la pull request. Si l’un d’eux a été modifié pendant l’exécution, il est mis de côté au lieu d’être supprimé, et **Fichiers conservés hors d'une PR**, dans le même panneau, liste ces dossiers pour que vous puissiez les examiner ou les supprimer.

## Déplacer ou supprimer en connaissance de cause

Avant de déplacer un dépôt ou de supprimer un projet, examinez les exécutions en attente, les références de livraison et l’historique des processus enregistré. Retirer une appartenance ne doit pas supprimer silencieusement vos dossiers source, mais supprimer les données de l’application peut effacer leur historique.

Arrêtez les processus concernés de l’application avant de restaurer manuellement une sauvegarde de base de données. Conservez la sauvegarde d’origine jusqu’à ce que les projets et chemins restaurés aient été vérifiés. Ne corrigez pas une erreur de démarrage en supprimant le répertoire de données sans comprendre quels enregistrements il contient.
