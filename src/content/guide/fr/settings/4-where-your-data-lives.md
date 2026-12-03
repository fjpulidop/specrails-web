<!-- guide-revision: mission-first-v1 -->

# Savoir quoi sauvegarder

Vos dépôts et les données locales de Specrails sont des parties différentes de l’espace de travail. Sauvegardez les deux lorsque vous protégez ou déplacez votre travail.

## Conserver les deux couches

Les fichiers source restent dans les dossiers que vous avez enregistrés. Les specs, les artefacts d’exécution, les worktrees et l’historique du projet peuvent avoir des emplacements gérés distincts. Le répertoire de données Specrails par défaut est `~/.specrails` ; une configuration d’environnement explicite peut le modifier.

Un projet logique à plusieurs dépôts conserve un seul backlog et une seule identité d’intégration tout en gardant des appartenances de dépôts séparées. Ajouter un dossier n’importe pas l’historique d’un autre projet.

## Déplacer ou supprimer en connaissance de cause

Avant de déplacer un dépôt ou de supprimer un projet, examinez les exécutions en attente, les références de livraison et l’historique des processus enregistré. Retirer une appartenance ne doit pas supprimer silencieusement vos dossiers source, mais supprimer les données de l’application peut effacer leur historique.

Arrêtez les processus concernés de l’application avant de restaurer manuellement une sauvegarde de base de données. Conservez la sauvegarde d’origine jusqu’à ce que les projets et chemins restaurés aient été vérifiés. Ne corrigez pas une erreur de démarrage en supprimant le répertoire de données sans comprendre quels enregistrements il contient.
