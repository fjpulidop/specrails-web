<!-- guide-revision: mission-first-v1 -->

# Mettre en attente, orienter et comprendre les coches

Vous pouvez préparer le message suivant pendant qu’un agent travaille, ou orienter explicitement l’invocation active. Envoyer et arrêter sont des actions distinctes.

## Mettre en attente ou orienter

Envoyer pendant une exécution place le message en attente du tour suivant. Les messages en attente proposent **Orienter**, la suppression et **Modifier**. Quand le compositeur est vide, **↑**/**↓** parcourt aussi la file pour modifier un message en attente sur place ; en supprimer un affiche **Annuler** pendant quelques secondes. La modification passe par le compositeur, ce qui permet de récupérer les références, les pièces jointes et le brouillon. Une fois la remise en cours, ces actions sont désactivées pour ne pas modifier une entrée que l’agent a peut-être déjà reçue.

Avec Claude et Codex, l’orientation explicite utilise le canal natif du fournisseur. Les autres chemins pris en charge remettent le message aux points de passage sûrs de Specrails MCP ; une entrée en attente est reportée à un tour suivant si elle ne peut pas être remise à temps. Une action déjà en cours n’est pas annulée rétroactivement par l’orientation.

## Lire les accusés de remise

| Icône | Signification |
| --- | --- |
| Une coche grise | **Envoyé à l’agent** : remise en préparation |
| Deux coches grises | **Transmis à l’agent** : le transport a confirmé la remise |
| Deux coches vertes | **Lu par l’agent** : l’agent a explicitement confirmé avoir lu l’entrée |

Survolez l’accusé ou donnez-lui le focus pour afficher son explication. Une réponse ultérieure du modèle ne prouve pas automatiquement qu’une correction a été lue. **Transmission non confirmée** n’est pas rejouée en silence ; examinez le message avant de décider quoi renvoyer.

Utilisez Arrêter lorsque vous voulez réellement arrêter l’invocation.
