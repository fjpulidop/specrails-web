<!-- guide-revision: mission-first-v1 -->

# Ajouter un projet et ses dépôts

Un projet est un produit logique avec un backlog partagé. Il peut contenir un dépôt, plusieurs dépôts ou des dossiers supplémentaires utilisés comme contexte.

## Créer le projet

Choisissez **Ajouter votre premier projet** sur l’écran d’accueil, ou **Ajouter un projet** dans la barre latérale. Choisissez le dossier principal (la racine de votre dépôt) et, si vous le souhaitez, un nom reconnaissable ; sans nom, Specrails utilise celui du dossier. Une vérification rapide confirme d’abord les outils requis : s’il manque quelque chose d’essentiel, **Ajouter** reste désactivé et **Plus d'infos** indique comment l’installer.

Il n’y a ni assistant de configuration ni commande à lancer. Le projet apparaît aussitôt dans la barre latérale et vous pouvez l’ouvrir tout de suite. En arrière-plan, Desktop prépare l’espace de travail du projet avec son moteur intégré, Specrails Core : un petit point pulsant sur la ligne du projet signale ce travail et disparaît quand tout est prêt. Si la préparation échoue pour un fournisseur, le projet fonctionne quand même avec les autres ; un point orange apparaît, et cliquer dessus relance la préparation.

Les missions, Intent et les specs fonctionnent tout de suite. Cette préparation ne modifie pas votre dépôt : Specrails garde ses propres fichiers dans son répertoire de données (voir [où vivent vos données](/docs/settings-where-your-data-lives)).

Pour un projet existant, utilisez **Paramètres du projet ▸ Général ▸ Dépôts et dossiers** pour ajouter les autres dossiers qui appartiennent au produit et choisir la branche d’intégration de chaque dépôt. Les noms de dépôt aident à distinguer des chemins comme `frontend/src/index.ts` et `api/src/index.ts` ; des identifiants d’appartenance stables gardent leurs contextes séparés.

## Choisir le périmètre d’implémentation

Une spec sans sélection explicite cible le dépôt principal. Sélectionnez chaque dépôt nécessaire à un changement avant de le lancer. Lire un autre dossier ne lui donne pas de périmètre d’implémentation. Les dossiers secondaires hors Git apportent du contexte mais ne peuvent pas être des cibles d’implémentation isolées supplémentaires.

Le projet possède son backlog et ses intégrations. Ajouter un dossier déjà utilisé ailleurs n’importe ni les tickets de l’autre projet ni son rattachement à Jira.

## Plusieurs projets sur un même dépôt

Vous pouvez ajouter à un nouveau projet un dépôt qu’un autre projet utilise déjà. Les projets sont indépendants : chacun a ses propres specs, exécutions, paramètres et espace de travail Specrails. Seul le checkout du code est partagé. Supprimer un projet laisse les autres intacts.

Ensuite : [s’orienter dans l’espace de travail](/docs/getting-started-the-dashboard-tour), [le travail sur plusieurs dépôts](/docs/getting-started-multiple-repositories) et [votre première mission](/docs/missions-first-mission).
