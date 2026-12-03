<!-- guide-revision: mission-first-v1 -->

# Examiner les processus et les logs conservés

Ouvrez Processus dans une mission enregistrée pour examiner les services actifs et leur historique conservé. Les processus terminés restent consultables après la disparition de leurs puces temporaires dans le compositeur.

## Trouver le processus concerné

Recherchez dans l’historique et vérifiez la commande, le dépôt, le répertoire de travail et l’heure de démarrage. Ouvrez ses logs pour examiner stdout et stderr, filtrer ou rechercher dans la sortie, mettre le suivi en pause, et copier ou télécharger l’instantané disponible.

L’historique survit au rechargement et à la reconnexion lorsque la persistance est disponible. La conservation est limitée par l’âge, le nombre et la taille de stockage ; un log n’est pas un enregistrement illimité. Les troncatures et les erreurs de persistance doivent rester visibles.

## Arrêter avec confirmation

Arrêter cible l’identité enregistrée du processus, pas seulement un PID réutilisé. Tant que la confirmation est en attente, l’état d’arrêt reste visible ; une erreur de requête peut être relancée sans prétendre que le service a disparu.

Après un redémarrage de Desktop, **Déconnecté** signifie que la supervision a été interrompue. L’état du processus dans le système d’exploitation peut être inconnu : Specrails n’adopte donc pas un ancien PID et ne le tue pas comme s’il lui appartenait encore. Supprimer une mission ou un projet supprime aussi son historique de processus.
