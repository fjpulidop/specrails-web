<!-- guide-revision: mission-first-v1 -->

# Façonner une spec dans Explore

Explore associe une conversation à un brouillon en direct. Utilisez-le lorsque la demande nécessite une investigation ou des décisions avant l’implémentation.

## Lever les incertitudes

Décrivez le résultat et fournissez les références de projet pertinentes. Demandez à l’agent d’examiner le comportement existant, d’identifier les contraintes et de comparer des options concrètes. Répondez aux questions qui changent la conception ; évitez d’accepter un long brouillon sans lire ses hypothèses.

Le brouillon peut évoluer pendant la conversation. Examinez ses critères d’acceptation, ses dépendances et ses dépôts cibles après chaque changement important. Du contexte provenant d’un autre dépôt ne donne pas automatiquement la permission de le modifier.

## Enregistrer un brouillon cohérent

Lorsque le contrat est prêt, enregistrez-le dans le backlog du projet. Rouvrir ou poursuivre un brouillon doit préserver ses champs plutôt que de supprimer silencieusement la sélection de dépôts.

Si une demande importante est découpée en specs plus petites ou planifiée en jalons, examinez le périmètre et les dépendances de chaque spec enfant. Le périmètre du parent est un point de départ, pas la preuve que chaque enfant a besoin de tous les dépôts. Choisissez ensuite un [loop d’implémentation](/docs/pipeline-rails-and-jobs).
