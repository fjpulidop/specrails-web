<!-- guide-revision: mission-first-v1 -->

# Ajouter un projet et ses dépôts

Un projet est un produit logique avec un backlog partagé. Il peut contenir un dépôt, plusieurs dépôts ou des dossiers supplémentaires utilisés comme contexte.

## Créer le projet

Ouvrez **Ajouter un projet**, choisissez le dossier principal et donnez au projet un nom reconnaissable. Ajoutez les autres dossiers qui appartiennent au produit, puis terminez les vérifications des prérequis. Desktop prépare le projet avec son moteur intégré, Specrails Core ; vous n’avez aucune commande d’installation à lancer. Un nouveau projet fonctionne tout de suite. Préparer des agents adaptés à son code est facultatif.

Pour un projet existant, utilisez **Paramètres du projet → Général → Dépôts et dossiers**. Les noms de dépôt aident à distinguer des chemins comme `frontend/src/index.ts` et `api/src/index.ts` ; des identifiants d’appartenance stables gardent leurs contextes séparés.

## Choisir le périmètre d’implémentation

Une spec sans sélection explicite cible le dépôt principal. Sélectionnez chaque dépôt nécessaire à un changement avant de le lancer. Lire un autre dossier ne lui donne pas de périmètre d’implémentation. Les dossiers secondaires hors Git apportent du contexte mais ne peuvent pas être des cibles d’implémentation isolées supplémentaires.

Le projet possède son backlog et ses intégrations. Ajouter un dossier déjà utilisé ailleurs n’importe ni les tickets de l’autre projet ni son rattachement à Jira.

## Plusieurs projets sur un même dépôt

Vous pouvez ajouter à un nouveau projet un dépôt qu’un autre projet utilise déjà. Les projets sont indépendants : chacun a ses propres specs, exécutions, paramètres et espace de travail Specrails. Seul le checkout du code est partagé. Supprimer un projet laisse les autres intacts.

Ensuite : [le travail sur plusieurs dépôts](/docs/getting-started-multiple-repositories) et [votre première mission](/docs/missions-first-mission).
