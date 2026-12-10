<!-- guide-revision: mission-first-v1 -->

# Intent : dites le problème, pas la solution

**Intent** est la façon de démarrer un travail dans Specrails. Au lieu d’écrire une solution, vous écrivez l’**intent** : le problème, le résultat recherché, comment vous saurez que ça a marché, qui et quoi est concerné, les limites et ce que personne ne sait encore. Specrails en dérive la spec, et vous relisez la spec au lieu de l’écrire. (Intent est le nouveau nom de ce qui s’appelait Flow, et il conserve tout ce que Flow savait faire.)

## L’intent

Un intent a six parties, et aucune pour la solution :

| Partie | Ce qu’elle contient |
| --- | --- |
| **Problème** | Ce qui ne va pas aujourd’hui, pour qui, et quand cela fait mal |
| **Résultat recherché** | Ce qui est vrai une fois résolu, avec une hypothèse facultative |
| **Comment nous le saurons** | Signaux observables ; ils deviennent des critères d’acceptation |
| **Qui et quoi est concerné** | Personnes, écrans ou systèmes |
| **Contraintes** | Limites que toute solution doit respecter |
| **Questions ouvertes** | Ce que personne ne sait encore ; les agents enquêtent au lieu de deviner |

Si vous nommez une solution (« ajouter un cache Redis »), l’intent garde son but (« l’API répond en moins de 200 ms ») comme résultat. Votre solution devient une contrainte si vous l’exigez, ou une question ouverte si c’est une option parmi d’autres. Un intent reste dans Specrails et n’est jamais envoyé à Jira.

## D’où vient un intent

- **Dans une mission.** Quand vous décrivez un travail, l’agent vous interroge sur les utilisateurs, les limites et la façon de savoir que ça a marché, puis affiche une carte **Intent** avec toutes les parties et, si la demande est ambiguë, deux lectures possibles. Cliquez sur une lecture ou répondez avec vos mots ; chaque question ouverte peut recevoir une réponse sur la carte. Une fois l’intent convenu, la carte affiche **Convenu** et demande **Comment voulez-vous continuer ?**. Pour sauter l’étape de l’intent dans une mission, envoyez `#noframe` ; `#frame` la réactive.
- **Dans Ajouter une spec.** **Intent** est le premier mode et s’ouvre par défaut. Décrivez le problème, appuyez sur **Écrire l’intent et une spec** et relisez les deux. Voir les [modes d’Ajouter une spec](/docs/specs-specs-and-the-backlog).
- **Sur n’importe quelle spec.** L’intent se trouve au-dessus de la description dans le détail de la spec, où vous pouvez modifier chaque partie ; une spec qui n’en a pas propose **Ajouter un intent**.

Tout agent qui travaille sur la spec reçoit d’abord l’intent, comme source de vérité du pourquoi et du résultat, jamais du comment. Quand un rail livre une spec qui a un intent, il est écrit sous le nom `intent.md` dans le changement OpenSpec, donc il vit dans Git à côté du code.

## Explorer ou Déléguer

Un intent validé propose deux chemins égaux. Aucun n’est recommandé ; vous choisissez.

- **Explorer** le construit avec un agent dans une session Intent isolée. Quand le résultat est le bon, un rail dérive la spec de ce que vous avez construit. À utiliser quand la forme n’est pas encore claire : quelque chose d’exploratoire ou de visuel.
- **Déléguer** demande à l’agent de rédiger la spec à partir de l’intent. Vous la relisez et un rail la construit avec [Implement](/docs/pipeline-rails-and-jobs). À utiliser quand ce que vous voulez est déjà clair.

## Démarrer une session Intent

Choisissez **Explorer**. La confirmation **Explorer avec l’agent** s’ouvre : Specrails crée un worktree isolé, sur sa propre branche Intent, où l’agent peut écrire du code, et votre branche principale n’est pas modifiée. Appuyez sur **Commencer à explorer**. Une spec provisoire portant votre intent apparaît sur le board avec l’étiquette **En Intent** ; cliquez dessus pour revenir à la mission.

Toute spec existante peut aussi être explorée : choisissez **Explorer avec l’agent** dans le menu de la spec sur le board, dans le détail de la spec ou sur une carte de lancement de rail. La même confirmation affiche la spec, son intent, le moteur et, dans un projet à plusieurs dépôts, un sélecteur **Dépôt**. La spec elle-même passe **En Intent** (aucune spec provisoire n’est créée). **Abandonner** la rend exactement comme elle était ; après la livraison, la spec est réécrite à partir de ce qui a été construit et son texte d’origine est conservé en commentaire.

## Travailler dans plusieurs dépôts

Un Intent peut travailler dans plusieurs dépôts du projet. La carte de l’intent les nomme (« Travaille dans A, B, C »), et l’agent peut ajouter un autre dépôt quand il en a besoin.

- Chaque dépôt a son propre worktree, et tous sont sur la même branche. L’agent n’écrit qu’à l’intérieur.
- L’ordre de lancement est enregistré comme des dépendances entre les PR des dépôts (A → B, ou A & B → C) et affiché par vagues, par exemple « A → B & C ».
- Chaque dépôt a son propre changement OpenSpec.

Voir [un projet, plusieurs dépôts](/docs/getting-started-multiple-repositories).

## Gardez le contrôle pendant la construction

Une barre au-dessus du compositeur affiche la branche du worktree, les fichiers modifiés avec les lignes ajoutées et supprimées, et le coût réel facturé par le fournisseur (jamais une estimation).

- **Voir les modifications** liste chaque fichier modifié avec son statut et ses +/−, dans tous les dépôts, mesurés depuis le commit de départ de l’Intent.
- **Suspendre l’Intent** arrête l’agent et conserve le worktree et la spec. La mission propose alors **Reprendre l’Intent**, même après un redémarrage de l’app.
- **Abandonner** supprime le worktree, sa branche et la spec provisoire, après confirmation. Une spec qui existait déjà revient exactement comme elle était.
- **Interrompez à tout moment** : écrivez pendant que l’agent travaille et votre message interrompt l’étape en cours.
- **Essayer l’application** : quand il y a quelque chose à essayer, l’agent propose **Démarrer l’application**, **Démarrer et exposer sur le réseau local** ou **Pas maintenant**. Pendant qu’elle tourne, **Aperçu** l’ouvre ; elle s’exécute depuis la copie de l’Intent, et Specrails l’arrête quand vous suspendez, abandonnez ou remettez l’Intent.

Intent n’écrit que dans ses worktrees, un par dépôt ; hors Intent, les missions restent en lecture seule. Une mission a un seul Intent à la fois.

## Remettre à un rail

Quand le résultat vous convient, appuyez sur **Remettre**. C’est refusé tant que rien n’a été construit, c’est-à-dire tant qu’aucun fichier n’a changé dans aucun dépôt. La ligne indique **Prêt à devenir une PR** et la carte **Transformer cet Intent en PR relue** s’ouvre, avec rail, moteur, modèle et effort déjà choisis. Ajustez-les si besoin et appuyez sur **Lancer**, ou sur **Pas encore** pour revenir. Si la limite de revue ou un budget est atteint, la ligne l’indique et rien n’est lancé.

Le rail dérive la spec et le changement OpenSpec à partir de ce que vous avez construit, les vérifie et les relit, archive le changement et livre comme toute exécution. La carte de livraison apparaît dans la mission, et le [dossier de revue](/docs/missions-review-and-delivery) montre quelle part du changement la spec dérivée explique. Si l’exécution échoue pour une raison technique, le travail revient intact dans l’Intent.

Avec plusieurs dépôts, **Remettre** fige tous les worktrees et lance une seule livraison pour le groupe, avec une PR par dépôt. Chaque description de PR contient un bloc « Part of a multi-repository change » qui liste les dépôts frères avec le lien de leur PR et « Merge after: … ». Si l’exécution réussit, le changement OpenSpec de chaque dépôt est archivé et ses specs sont fusionnées ; un changement qui ne peut pas être archivé reste actif dans cette PR. **Revenir dans Intent** et **Relancer** fonctionnent pour tous les dépôts.

## Quand une vérification ne peut pas tourner ici

Une exécution vérifie le changement avec les commandes de vérification du projet ou, à défaut, avec la vérification détectée dans chaque dépôt (un script de test dans package.json, pytest, go test ou cargo test). Elle exécute aussi les commandes que propose le tasks.md du changement.

Quand une vérification ne peut pas tourner sur cette machine, par exemple parce qu’il n’y en a aucune, qu’une chaîne d’outils manque ou qu’un registre privé répond 401, l’exécution s’arrête à la vérification et indique quoi ajouter. Elle n’échoue pas avec une erreur obscure.

Si votre CI exécute ces vérifications, ouvrez **Changer la méthode** sur la carte **Remettre** et activez **Laisser la vérification à la CI si une vérification ne peut pas tourner ici**. L’option est désactivée par défaut.

- Une vérification qui ne peut pas tourner ici n’arrête plus l’exécution. Celle-ci passe à la revue, où le relecteur lit le code et les tests, puis archive le changement et livre.
- Les vérifications qui peuvent tourner décident toujours.
- Le dossier de revue signale que le changement n’a pas été vérifié localement et demande de vérifier la CI de la PR avant de fusionner. La description de la PR commence par « Not verified locally. »
- **Relancer** conserve votre choix.

Quand une exécution revient parce qu’une vérification n’a pas pu tourner, l’agent de l’Intent propose cette option.

## Jira seulement à la livraison

Jira ne reçoit rien pendant l’Intent ni si vous l’abandonnez. Dans les projets connectés à [Jira](/docs/integrations-jira-integration), le ticket n’est créé que lorsque la livraison arrive en revue, déjà complet avec la spec dérivée.

## Prérequis

Intent nécessite que le Specrails Core intégré à Desktop le prenne en charge. Si **Commencer à explorer** est désactivé, la carte liste ce qui manque ; mettez à jour Specrails Core depuis **Paramètres de Desktop → Mises à jour → Specrails Core**. Le coût d’Intent apparaît dans Analytics comme surface à part, **Intent**.
