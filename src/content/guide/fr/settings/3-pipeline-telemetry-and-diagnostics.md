<!-- guide-revision: mission-first-v1 -->

# Diagnostiquer un problème avec des preuves

Un rapport de problème utile identifie la version de l’application, l’opération concernée et l’échec observable, sans exposer de données de projet sans rapport.

## Capturer l’état pertinent

Notez votre système d’exploitation, la version de Specrails, le fournisseur, l’identifiant de l’exécution ou de la conversation et l’erreur exacte. Incluez l’étape en échec et les logs pertinents. Distinguez une interface déconnectée d’une base de données vide : vérifiez d’abord l’état du backend et du runtime avant de conclure que des enregistrements ont été perdus.

Pour les problèmes de livraison, identifiez le dépôt, la branche et l’action. Préservez les changements locaux et les worktrees jusqu’à ce que l’échec soit compris. Pour les problèmes de navigateur, précisez si vous avez utilisé l’application native ou une surface de développement ou hébergée dans un navigateur.

## Partager un rapport borné

Retirez les identifiants, les jetons de session et le code source sans rapport des logs ou des captures d’écran. Les requêtes aux modèles, les intégrations et les fonctions de diagnostic facultatives ont leurs propres limites en matière de données ; « local-first » ne signifie pas que chaque opération configurée fonctionne hors ligne.

Signalez une séquence reproductible et le résultat attendu via le [suivi des tickets](https://github.com/fjpulidop/specrails-desktop/issues) du projet.


## Preuves d’aboutissement

L’historique des loops stocke un résultat final indépendamment de la télémétrie facultative du fournisseur.
Il sépare l’exécution du processus de l’acceptation et de la livraison par Core, et distingue
les étapes, les évaluations du decider et les tours d’agent. Les durées et tentatives des phases viennent du
journal de Core ; aucun coût par phase n’est déduit du total. Les runtimes plus anciens laissent les
preuves d’acceptation indisponibles. Voyez comment [lire le résultat de l’implémentation](/docs/pipeline-the-job-detail-view).
