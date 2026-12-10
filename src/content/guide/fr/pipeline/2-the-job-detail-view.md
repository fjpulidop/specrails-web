<!-- guide-revision: mission-first-v1 -->

# Examiner une exécution avant de la relancer

Le détail de l’exécution réunit la progression des étapes, les logs, la vérification et le contexte de livraison. Commencez ici lorsqu’une implémentation s’arrête ou qu’un résultat demande une explication.

## Trouver la limite réelle

Lisez l’étape en échec et son erreur avant de redémarrer. Distinguez les prérequis manquants, le quota ou l’authentification du fournisseur, les échecs de commande, les critères de spec non remplis et les conflits de livraison. Le dernier paragraphe d’un modèle ne remplace pas le résultat enregistré.

Ouvrez les logs concernés et le diff du dépôt. Cherchez les commandes réellement exécutées, leur code de sortie et toute vérification ignorée. Les informations de coût ou de tokens peuvent être estimées ou indisponibles selon le fournisseur.

## Lire la carte d’échec

Une exécution en échec ou arrêtée s’ouvre sur **Causes de l’échec** : une carte de diagnostic avec la cause (tests en échec, limite du fournisseur, environnement, port déjà utilisé, tâches inachevées, spec rejetée, bloquée, temps écoulé ou inconnue) et, quand ils sont enregistrés, l’étape et la tentative où elle s’est arrêtée. Jusqu’à trois remèdes suivent, chacun précisant ce qu’il fait de votre travail : **Continuer**, **Continuer vers la revue**, **Modifier la spec et relancer**, **Réparer l'environnement** ou ouvrir les logs à l’endroit de l’échec. **Recommencer** se trouve dans le menu **⋯** et relance depuis la base, sans le travail de cette tentative.

**Continuer** garde tout ce que l’exécution a fait et poursuit dans le même worktree comme tentative suivante. Quand la cause est connue et que davantage de travail peut la corriger, Specrails continue une fois de lui-même et l’enregistre comme *Specrails a continué automatiquement* ; il ne le fait jamais pour des identifiants, des refus de politique, des limites de dépense ou d’usage, un arrêt que vous avez choisi ou le même échec deux fois. Désactivez ce comportement dans **Paramètres ▸ Fournisseurs d'IA ▸ Continuer les exécutions en échec**.

Sous la carte, une **Analyse IA** lit le log avec le même fournisseur et le même modèle et cite les lignes sur lesquelles elle s’appuie. Elle est signalée comme une lecture par l’IA et ne remplace jamais le diagnostic enregistré ; vérifiez ses citations avant d’agir. Quand la limite du fournisseur a causé l’échec, lancez-la vous-même avec **Analyser avec l’IA**.

Pour les exécutions de loops, **Graphe d’exécution** dessine le chemin suivi par l’exécution (activez **Seulement le chemin suivi** pour masquer le reste) et **Détail du journal** affiche un bloc repliable par étape. **Reprendre à partir d’ici**, sur une tentative terminée, démarre une exécution liée exactement à partir de ce point.

## Poursuivre le bon travail

Utilisez le remède que la carte propose pour cette exécution. Ne lancez pas plusieurs implémentations identiques parce qu’une vue tarde à se reconnecter. Vérifiez d’abord le statut qui fait foi.

Une révision doit conserver la spec figée d’origine et le contexte de livraison. Si vous visez un autre périmètre, mettez à jour le backlog et lancez une nouvelle exécution. Gardez l’identifiant de l’exécution et les logs pertinents d’un rapport d’erreur lorsque vous [signalez un problème](/docs/settings-pipeline-telemetry-and-diagnostics).

## Lire le résultat de l’implémentation

Avec un runtime Core qui prend en charge les preuves d’acceptation, l’exécution terminée affiche
quatre états distincts : implémentation, validation, archivage et livraison. « Vérifiée avec
exceptions » signifie que des interprétations d’exigences acceptées ou des vérifications
complémentaires échouées ou indisponibles restent visibles. « Livraison par l’hôte en attente »
signifie que Core n’a pas effectué le travail de livraison de l’hôte, même si le changement a été archivé.

Ouvrez **Preuves, exceptions et durées des phases** pour examiner les décisions, les références
d’approbation, la portée et les limites des mesures, les constats de revue et les durées de phase
enregistrées. Les vérifications obligatoires et les exigences non résolues bloquent l’acceptation.
Un benchmark Node réussi n’établit pas les performances de rendu dans le navigateur. Les changements
d’exigences importants nécessitent une autorisation existante de l’utilisateur ou de l’hôte ; les
interprétations mineures peuvent être acceptées par le relecteur avec une raison et un impact enregistrés.

Le succès de l’exécution décrit le processus. Si le runtime actuel signale une implémentation
incomplète ou une validation bloquée ou en attente, Desktop clôt l’exécution comme bloquée
et ne termine pas ses tickets. Les runtimes plus anciens ou indisponibles affichent les preuves
d’acceptation comme indisponibles ; un processus réussi ne prouve pas à lui seul l’acceptation.
Le résultat est un instantané capturé à la fin, pas une revalidation des modifications ultérieures.

Les compteurs finaux distinguent les étapes exécutées, les évaluations du decider et les tours d’agent.
Une exécution du loop intégré Implement peut compter une étape, zéro évaluation du decider et de nombreux
tours d’agent. Les durées et tentatives des phases Core sont affichées lorsqu’elles sont enregistrées ;
les coûts par phase sont indisponibles, car l’usage du fournisseur est attribué aux étapes du loop. Les
reçus valides de tests complets sont réutilisés jusqu’à ce que leurs entrées changent ; chaque phase n’a
pas besoin d’une nouvelle exécution identique de toute la suite.

## Reprendre l’exécution d’origine

Les exécutions enregistrées conservent leur workflow, leur périmètre de dépôts et leur contexte de livraison d’origine. Répondez à une question en attente ou approuvez explicitement l’opération affichée. Pour une écriture interrompue, examinez d’abord le diff du worktree, puis sélectionnez les tentatives exactes à récupérer. Le nœud et la portée distinguent des branches distinctes qui sont passées par la même étape. La reprise conserve l’exécution existante et sa comptabilité.

Un accusé d’annulation signifie que la demande a été enregistrée ; attendez que l’exécution se stabilise avant de démarrer un travail concurrent. Les accusés d’orientation distinguent une instruction acceptée d’une instruction consommée par une tentative ultérieure de l’agent. Aucun de ces accusés ne prouve que le changement demandé a été réalisé. Une information de coût manquante ne signifie pas un coût nul.

## Après un redémarrage du workflow

Après un plantage, reprenez le workflow enregistré avec sa configuration et ses dépôts d’origine. Une écriture interrompue exige de sélectionner la tentative exacte après avoir examiné le diff du worktree. Les étapes terminées sont réutilisées. Un appel au fournisseur dont la réponse a été perdue reste compté comme interrompu, avec un usage inconnu ; il n’est jamais présenté comme gratuit. Si la livraison d’origine ne peut pas être prouvée à partir des enregistrements, la récupération affiche une erreur et préserve le worktree.

Lorsqu’une étape de décision se met en pause pour poser une question, la reprise réutilise la décision enregistrée et transmet la réponse humaine à l’étape suivante. Elle ne rappelle pas le modèle pour cette même décision. Un prompt en pause peut nécessiter un autre tour du modèle pour agir sur votre réponse.

## Conservation de l’historique

Les exécutions enregistrées sont conservées indéfiniment par défaut. Dans **Exécutions enregistrées → Conservation de l’historique**, un projet peut plutôt les conserver de 1 à 3650 jours. Rien n’est supprimé en arrière-plan : enregistrez la règle, choisissez **Aperçu du nettoyage** et examinez chaque exécution et sa raison avant **Supprimer les historiques expirés**. Une exécution reste protégée tant qu’elle est active, attend votre réponse ou votre approbation, a une écriture interrompue, a une livraison ouverte ou un fork qui dépend encore d’elle. Seul l’historique d’exécution situé dans le stockage Specrails du projet est supprimé ; votre dépôt, vos worktrees, le journal des jobs et les enregistrements de coûts restent. Une exécution expirée apparaît comme **Expiré** et ne peut plus être reprise ni forkée. Les versions de Core encore utilisées par une exécution conservée sont toujours gardées.
