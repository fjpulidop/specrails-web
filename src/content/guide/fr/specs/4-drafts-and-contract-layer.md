<!-- guide-revision: mission-first-v1 -->

# Brouillons, contrats et périmètre figé

Les brouillons sont un état de planification modifiable. Une implémentation admise conserve un instantané de sa spec et de son périmètre de dépôts, pour que des modifications ultérieures ne redéfinissent pas un travail déjà en cours.

## Examiner avant de lancer

Les brouillons apparaissent sur le tableau avec une pastille **Brouillon** et peuvent ne pas encore avoir de priorité ; ils ne sont jamais supprimés automatiquement. Le Contract Layer facultatif ajoute cinq sections à une spec : contrat de nommage, formes de données, machine à états, invariants et liste des fichiers touchés. Ajoutez-le depuis Quick, depuis les préréglages Max ou Desktop d’Explore, ou plus tard depuis le détail de la spec, où un badge indique combien de sections s’appliquent.

Utilisez le contrat pour consigner les interfaces, les formes de données, les invariants et les critères d’acceptation là où ils comptent. Préférez des exigences précises à une longue liste de fichiers devinés. L’agent doit vérifier les relations dans le code source plutôt que de traiter une liste de fichiers proposée comme un fait.

Enregistrez la sélection de dépôts prévue avec la spec. Le lancement peut ajouter des dépôts nécessaires, mais il ne doit pas omettre silencieusement une cible exigée par le contrat enregistré.

## Réviser en connaissance de cause

Modifier le backlog pendant qu’une exécution est active change le travail futur, pas la demande figée de cette exécution. Utilisez **Demander des changements** sur la livraison, ou ajoutez un addendum à la spec, pour poursuivre l’implémentation examinée avec son contexte d’origine et une correction explicite.

Pour un nouveau périmètre, mettez à jour la spec et démarrez une nouvelle exécution. Comparez le résultat au contrat enregistré et aux [preuves de livraison](/docs/missions-review-and-delivery), pas seulement à la dernière formulation dans le chat.
