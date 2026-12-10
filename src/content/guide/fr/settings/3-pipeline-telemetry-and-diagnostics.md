<!-- guide-revision: mission-first-v1 -->

# Diagnostiquer un problème avec des preuves

Un rapport de problème utile identifie la version de l’application, l’opération concernée et l’échec observable, sans exposer de données de projet sans rapport.

## Capturer l’état pertinent

Notez votre système d’exploitation, la version de Specrails, le fournisseur, l’identifiant de l’exécution ou de la conversation et l’erreur exacte. Incluez l’étape en échec et les logs pertinents. Distinguez une interface déconnectée d’une base de données vide : vérifiez d’abord l’état du backend et du runtime avant de conclure que des enregistrements ont été perdus.

Pour les problèmes de livraison, identifiez le dépôt, la branche et l’action. Préservez les changements locaux et les worktrees jusqu’à ce que l’échec soit compris. Pour les problèmes de navigateur, précisez si vous avez utilisé l’application native ou une surface de développement ou hébergée dans un navigateur.

## Enregistrer un rapport de problème

**Signaler un problème** enregistre un ZIP sur votre ordinateur ; rien n’est envoyé. Ouvrez-le depuis **Paramètres ▸ À propos**, depuis le bandeau qui suit un arrêt du serveur, ou en tapant *signaler un problème* dans la palette de commandes. Avant l’enregistrement, la fenêtre liste chaque fichier et affiche son contenu : versions et système d’exploitation, paramètres de l’application sans secrets, logs du serveur, arrêts inattendus et moments où l’application ne répondait plus. Les jetons, clés, mots de passe et identifiants présents dans les URL sont masqués et votre dossier personnel apparaît sous la forme `~`, mais lisez les fichiers avant de les partager : un nom de projet ou de fichier peut encore apparaître.

## Si le serveur local s’arrête

L’application de bureau fait tourner un petit serveur local et le redémarre s’il s’arrête ; les fenêtres ouvertes se reconnectent d’elles-mêmes et la barre d’état affiche **Reconnexion…** pendant quelques secondes. Un bandeau explique quand et pourquoi il s’est arrêté, et le travail en cours à ce moment peut devoir être relancé. Après trois redémarrages en une minute, Specrails cesse de réessayer et affiche une boîte de dialogue avec **Réessayer** ; vos projets enregistrés restent sur le disque.

## Partager un rapport borné

Retirez les identifiants, les jetons de session et le code source sans rapport des logs ou des captures d’écran. Les requêtes aux modèles, les intégrations et les fonctions de diagnostic facultatives ont leurs propres limites en matière de données ; « local-first » ne signifie pas que chaque opération configurée fonctionne hors ligne.

Signalez une séquence reproductible et le résultat attendu via le [suivi des tickets](https://github.com/fjpulidop/specrails-desktop/issues) du projet.

## Télémétrie du pipeline

La télémétrie du pipeline enregistre localement les traces, métriques et logs des jobs de pipeline mis en file d’attente, au format standard OpenTelemetry. Elle est activée par défaut pour les projets sans choix enregistré ; désactivez-la dans **Paramètres du projet ▸ Télémétrie**. Quand un job a de la télémétrie, **Exporter le diagnostic** télécharge un ZIP avec les métadonnées du job, ses signaux, son log et un résumé lisible. Les exécutions de loops et les sessions interactives comme les missions ne sont pas instrumentées. Rien n’est envoyé nulle part.

## Preuves d’aboutissement

L’historique des loops stocke un résultat final indépendamment de la télémétrie facultative du fournisseur.
Il sépare l’exécution du processus de l’acceptation et de la livraison par Core, et distingue
les étapes, les évaluations du decider et les tours d’agent. Les durées et tentatives des phases viennent du
journal de Core ; aucun coût par phase n’est déduit du total. Les runtimes plus anciens laissent les
preuves d’acceptation indisponibles. Voyez comment [lire le résultat de l’implémentation](/docs/pipeline-the-job-detail-view).
